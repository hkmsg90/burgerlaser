// 우편번호·주소·상세주소 입력 묶음.
// - "주소 검색" 버튼을 누르면 카카오(다음) 우편번호 서비스 팝업이 열리고,
//   선택한 주소의 우편번호와 도로명 주소가 자동으로 채워진다.
// - 팝업이 막히거나 서비스를 못 불러오면 직접 입력으로 fallback 한다.
"use client";

import { useState } from "react";

type DaumPostcodeData = {
  zonecode: string;
  roadAddress: string;
  jibunAddress: string;
  buildingName?: string;
  apartment?: string;
};

declare global {
  interface Window {
    daum?: {
      Postcode: new (options: {
        oncomplete: (data: DaumPostcodeData) => void;
      }) => { open: () => void };
    };
  }
}

let scriptPromise: Promise<void> | null = null;

function loadPostcodeScript(): Promise<void> {
  if (window.daum?.Postcode) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src =
        "https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";
      script.onload = () => resolve();
      script.onerror = () => {
        scriptPromise = null;
        reject(new Error("주소 검색을 불러오지 못했어요."));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

export default function AddressFields({
  idPrefix,
  postalCode,
  address,
  addressDetail,
  onPostalCodeChange,
  onAddressChange,
  onAddressDetailChange,
  inputClassName,
}: {
  idPrefix: string;
  postalCode: string;
  address: string;
  addressDetail: string;
  onPostalCodeChange: (value: string) => void;
  onAddressChange: (value: string) => void;
  onAddressDetailChange: (value: string) => void;
  inputClassName: string;
}) {
  const [searchError, setSearchError] = useState("");

  const openSearch = async () => {
    setSearchError("");
    try {
      await loadPostcodeScript();
      if (!window.daum?.Postcode) throw new Error("unavailable");
      new window.daum.Postcode({
        oncomplete: (data) => {
          onPostalCodeChange(data.zonecode);
          const base = data.roadAddress || data.jibunAddress;
          const extra =
            data.apartment === "Y" && data.buildingName
              ? ` (${data.buildingName})`
              : "";
          onAddressChange(base + extra);
          document
            .getElementById(`${idPrefix}-address-detail`)
            ?.focus();
        },
      }).open();
    } catch {
      setSearchError(
        "주소 검색을 열지 못했어요. 우편번호와 주소를 직접 입력해 주세요.",
      );
    }
  };

  return (
    <>
      <div>
        <label
          htmlFor={`${idPrefix}-postal`}
          className="mb-1 block text-sm font-bold text-[var(--text)]"
        >
          우편번호
        </label>
        <div className="flex gap-2">
          <input
            id={`${idPrefix}-postal`}
            value={postalCode}
            onChange={(e) => onPostalCodeChange(e.target.value)}
            placeholder="예: 05510"
            autoComplete="postal-code"
            inputMode="numeric"
            className={`${inputClassName} min-w-0 flex-1`}
          />
          <button
            type="button"
            onClick={() => void openSearch()}
            className="min-h-11 shrink-0 rounded-[var(--radius)] border border-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--accent)]"
          >
            주소 검색
          </button>
        </div>
        {searchError && (
          <p role="alert" className="mt-1 text-xs font-semibold text-red-600">
            {searchError}
          </p>
        )}
      </div>
      <div>
        <label
          htmlFor={`${idPrefix}-address`}
          className="mb-1 block text-sm font-bold text-[var(--text)]"
        >
          물건 받을 주소
        </label>
        <input
          id={`${idPrefix}-address`}
          value={address}
          onChange={(e) => onAddressChange(e.target.value)}
          placeholder="주소 검색으로 채우거나 직접 입력해 주세요"
          autoComplete="street-address"
          className={inputClassName}
        />
      </div>
      <div>
        <label
          htmlFor={`${idPrefix}-address-detail`}
          className="mb-1 block text-sm font-bold text-[var(--text)]"
        >
          상세주소
        </label>
        <input
          id={`${idPrefix}-address-detail`}
          value={addressDetail}
          onChange={(e) => onAddressDetailChange(e.target.value)}
          placeholder="예: 101동 101호"
          className={inputClassName}
        />
      </div>
    </>
  );
}
