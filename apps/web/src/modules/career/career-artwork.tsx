import styles from "./career-chapters.module.css";
import type { ArtKind } from "./career-work";

function Art({ kind }: { readonly kind: ArtKind }) {
  switch (kind) {
    case "dispatch":
      return (
        <>
          <path d="M12 28h86q20 0 33 19l8 7q12 12 32 12h118M12 66h277M12 104h86q20 0 33-19l8-7q12-12 32-12h118" />
          <path data-trace pathLength="1" d="M12 28h86q20 0 33 19l8 7q12 12 32 12h118" />
          <path data-trace pathLength="1" d="M12 104h86q20 0 33-19l8-7q12-12 32-12h118" />
          <path data-trace pathLength="1" d="M12 66h277" />
          <path data-figure d="M289 47h43l16 18-16 18h-43zM300 65h.1M311 61h18m-18 8h12" />
          <path d="M15 20v16m13-16v16m-13 22v16m13-16v16m-13 22v16m13-16v16" />
        </>
      );
    case "receipt":
    case "pipeline": {
      const before = kind === "receipt" ? 155 : 111;
      const after = kind === "receipt" ? 39 : 38;
      return (
        <>
          <path d="M12 20v92m0-15h334M89 20v77m77-77v77m77-77v77m77-77v77" opacity=".38" />
          <rect x="12" y="33" width="308" height="13" rx="3" data-bar="old" />
          <rect x="12" y="67" width={(308 * after) / before} height="13" rx="3" data-bar="new" />
          <path d="M329 32v16m-2-8h7M18 104v6m76-6v6m77-6v6m77-6v6m76-6v6" />
          {kind === "pipeline" && (
            <path data-trace pathLength="1" d="M328 69h10v20h-11m1-9h19m-18-10h8" />
          )}
        </>
      );
    }
    case "history":
      return (
        <>
          {[12, 108, 236].map((x, col) => (
            <g key={x} data-figure transform={`translate(${x},${col === 2 ? 19 : 33})`}>
              <path d={col === 2 ? "M0 0h105v93H0zM0 20h105" : "M0 0h71v66H0zM0 15h71"} />
              {Array.from({ length: col === 2 ? 4 : 2 }, (_, row) => 30 + row * 14).map((y) => (
                <path key={y} d={col === 2 ? `M10 ${y}h12m8 0h30m8 0h26` : `M8 ${y}h9m8 0h34`} />
              ))}
            </g>
          ))}
          <path data-trace pathLength="1" d="M179 63h48l-6-6m6 6-6 6M83 77h11v37h118V82h14" />
        </>
      );
    case "search":
      return (
        <>
          <path d="M13 40h87v52H13zM24 54h52M24 65h34M24 76h43M268 36h74v62h-74zM279 50h47m-47 15h26m-26 15h40" />
          <path data-trace pathLength="1" d="M100 66h41m86 0h41" />
          <path data-figure d="M141 43h86l-30 30v22l-24-10v-12zM155 52h58m-49 8h40m-31 8h23" />
          <path data-signal d="M250 60v12m-7-6h14" />
        </>
      );
    case "payments":
      return (
        <>
          <path d="M13 33h75v64H13zM23 46h41m-41 11h47m-47 11h31m-31 11h42M135 47v48m13-48v48m13-48v48m13-48v48M253 43h89v50h-89zM263 58h68m-68 13h34" />
          <path data-trace pathLength="1" d="M88 66h47m39 0h79m-12-8 12 8-12 8" />
          <path data-signal d="M123 48l9-8m-9 0 9 8M123 94l9-8m-9 0 9 8" />
        </>
      );
    case "schema":
      return (
        <>
          <path d="M18 40h61v63H18zm8-8h61v63m-53-71h61v63M30 55h33M30 67h21M30 80h29" />
          <path
            data-trace
            pathLength="1"
            d="M99 65h66m-7-6 7 6-7 6M226 52h36v-21h18m-54 37h36v24h18"
          />
          <path
            data-figure
            d="M171 37h55v56h-55zM280 12h59v40h-59zM280 74h59v40h-59zM171 51h55m-55 13h55m-55 14h55m54-51h59m-59 12h59m-59 49h59m-59 13h59"
          />
          <path data-signal d="M180 44h10m99-24h10m-10 61h10" />
        </>
      );
    case "mentorship":
      return (
        <>
          <path d="M20 95h312M54 95V69m119 26V47m118 48V24" />
          <path data-trace pathLength="1" d="M54 69h119V47h118V24" />
          <path
            data-figure
            d="M34 40h40v29H34zM148 18h50v29h-50zM264 8h55v16h-55zM42 51h19m-19 8h25m90-31h17m-17 8h31"
          />
          <path data-signal d="m286 16 4 4 7-8" />
        </>
      );
    case "rollback":
      return (
        <>
          <path d="M14 64h330M43 29h83v23H43zM225 29h83v23h-83zM225 80h83v23h-83zM57 40h36m146 0h36m-36 51h36" />
          <path
            data-trace
            pathLength="1"
            d="M84 52v12h182V52m-9 5 9-5 9 5M307 54q21 10 21 25v12h-20m6 5-6-5 6-5M224 91H84V65"
          />
          <path data-signal d="M152 58v12m119-12v12" />
        </>
      );
    case "ticket":
      return (
        <>
          <path d="M15 22h162v92H15zM15 40h162M37 40v74M49 52h108M50 64h41v34H50zM103 64h54v34h-54z" />
          <path
            data-figure
            d="M209 37h132v19c-13 1-13 18 0 19v20H209V75c13-1 13-18 0-19zM305 42v47"
          />
          <path
            data-trace
            pathLength="1"
            d="M226 54h65m-65 14h48m-48 12h32m65-21h7m-7 6h7m-7 6h7"
          />
        </>
      );
    case "referral":
      return (
        <>
          <path d="M16 43h78v45H16zM26 54h39m-39 11h29m-29 11h44M251 13h92v24h-92zm0 40h92v24h-92zm0 40h92v24h-92z" />
          <path data-trace pathLength="1" d="M94 66h64V25h93M158 66h93m-93 0v39h93" />
          <path data-signal d="M262 25h51m-51 40h36m-36 40h60" />
        </>
      );
    case "regression":
      return (
        <>
          <path d="M13 22h113v87H13zM13 37h113M26 51h48m-34 13h65m-65 13h53m-67 15h39M225 22h117v87H225zM225 37h117M252 52h75m-75 17h75m-75 17h75" />
          <path data-trace pathLength="1" d="M127 67h97m-9-7 9 7-9 7" />
          <path data-signal d="m235 52 3 4 6-8m-9 21 3 4 6-8m-9 21 3 4 6-8" />
        </>
      );
    case "trading":
      return (
        <>
          <path d="M12 27h154v78H12zM12 45h154M24 57h46m16 0h38m14 0h15M24 69h38m24 0h42m10 0h15M24 81h57m5 0h37m15 0h15M24 93h48m14 0h37m15 0h15" />
          <path data-trace pathLength="1" d="M166 66h52m-7-6 7 6-7 6" />
          <path
            data-figure
            d="M247 39h-12v22l-9 5 9 5v22h12m79-54h12v22l9 5-9 5v22h-12m-69-42h56m-56 15h43m-43 15h56"
          />
        </>
      );
    case "internal":
      return (
        <>
          <path d="M14 19h65v27H14zM14 53h65v27H14zM14 87h65v27H14zM236 23h107v86H236zM236 39h107M248 54h80m-80 12h60m-60 14h72m-72 14h44" />
          <path data-trace pathLength="1" d="M79 33h56v33h101M79 67h56m-56 34h56V67" />
          <path data-signal d="M125 67h20m-10-10v20" />
        </>
      );
    case "services":
      return (
        <>
          <path d="M16 21h108v91H16zM26 31h22v23H26zm29 0h22v23H55zm29 0h30v23H84zM26 63h88m-88 13h88m-88 13h88m-88 13h88" />
          <path data-trace pathLength="1" d="M124 66h68m-8-8 8 8-8 8" />
          <path
            data-figure
            d="M215 15h123v26H215zm0 39h123v26H215zm0 39h123v26H215zM228 28h69m-69 39h53m-53 39h78"
          />
        </>
      );
    case "stream":
      return (
        <>
          <path d="M12 39c0-14 63-14 63 0v52c0 14-63 14-63 0zm0 0c0 14 63 14 63 0M12 65c0 14 63 14 63 0M280 39c0-14 63-14 63 0v52c0 14-63 14-63 0zm0 0c0 14 63 14 63 0m-63 26c0 14 63 14 63 0M76 54h204M76 77h204" />
          <path data-trace pathLength="1" d="M76 66h204m-8-7 8 7-8 7" />
          <path data-figure d="M110 59h28v15h-28zm54 0h28v15h-28zm54 0h28v15h-28z" />
        </>
      );
    case "order":
      return (
        <>
          <path d="M16 24h72v84H16zM27 42h50m-50 12h35m-35 12h50m-50 12h30m-30 12h48M139 38h77v70l-10-6-10 6-10-6-10 6-10-6-10 6-17-6zM152 56h50m-50 14h31m-31 14h46M267 35h75v65h-75zM267 45l37 20 38-20" />
          <path data-trace pathLength="1" d="M91 67h45m-8-6 8 6-8 6m89-6h48m-8-6 8 6-8 6" />
        </>
      );
    case "screens":
      return (
        <>
          <path d="M14 22h121v81H14zM14 40h121M34 54h80m-80 15h55m-55 15h75M155 17h49v91h-49zM163 31h33m-33 15h33m-33 15h23m-23 15h33m-24 18h14M224 21h119v76H224zM224 38h119m-79 59v14m39-14v14m-51 0h62m-78-55h95m-95 16h62" />
          <path data-trace pathLength="1" d="M44 103v15h260v-7M180 108v10" />
        </>
      );
  }
}

export function CareerArtwork({
  kind,
  labels,
}: {
  readonly kind: ArtKind;
  readonly labels: readonly string[];
}) {
  return (
    <figure className={styles.plate} aria-hidden="true">
      <svg
        viewBox="0 0 356 128"
        className={styles.art}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
        strokeLinecap="round"
        aria-hidden="true"
        focusable="false"
      >
        <Art kind={kind} />
      </svg>
      <div className={styles.plateLabels}>
        {labels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
    </figure>
  );
}
