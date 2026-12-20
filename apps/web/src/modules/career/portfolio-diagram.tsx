type DiagramName =
  | "freight"
  | "latency"
  | "history"
  | "search"
  | "migration"
  | "mentorship"
  | "deploy";
export function PortfolioDiagram({
  name,
  className,
}: {
  readonly name: DiagramName;
  readonly className?: string | undefined;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={className}
      viewBox="0 0 480 174"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinejoin="round"
    >
      {name === "freight" && (
        <>
          <path
            opacity=".28"
            d="M30 44H175M30 87H175M30 130H175M312 87H453"
            strokeDasharray="3 6"
          />
          <path d="M60 44H165Q185 44 205 65T264 87H395M60 87H395M60 130H165Q185 130 205 109T264 87" />
          <path fill="var(--figure-bg)" d="m348 64 31-17 31 17v38l-31 17-31-17z" />
          <path d="m348 64 31 18 31-18m-31 18v37m-20-60 31 18v9" />
          <circle cx="60" cy="44" r="5" fill="currentColor" />
          <circle cx="60" cy="87" r="5" fill="currentColor" />
          <circle cx="60" cy="130" r="5" fill="currentColor" />
          <circle cx="280" cy="87" r="8" fill="currentColor" />
        </>
      )}
      {name === "latency" && (
        <>
          <path opacity=".4" d="M111 69h308m-308 52h308" />
          <path d="M38 25h55v116l-9-8-9 8-9-8-9 8-9-8-10 8zM49 48h32M49 59h23m-23 19h30m-30 13h28" />
          <rect
            x="112"
            y="59"
            width="292"
            height="20"
            rx="2"
            fill="currentColor"
            opacity=".47"
            data-ink="bar"
          />
          <rect x="112" y="111" width="73" height="20" rx="2" fill="currentColor" data-ink="bar" />
          <path opacity=".38" d="M209 51v31m48-31v31m48-31v31m48-31v31m48-31v31" />
        </>
      )}
      {name === "history" && (
        <>
          <path
            opacity=".45"
            d="M38 35h108v105H38zm296 0h108v105H334zM151 87h178m-11-8 11 8-11 8"
          />
          {[49, 78, 107, 345, 374, 403].flatMap((x) =>
            [46, 68, 90, 112].map((y) => (
              <rect
                data-ink="tile"
                key={`${x}-${y}`}
                x={x}
                y={y}
                width="23"
                height="16"
                rx="2"
                fill={(x + y) % 3 === 0 ? "currentColor" : "none"}
                opacity={(x + y) % 3 === 0 ? ".5" : ".9"}
              />
            )),
          )}
          <path
            d="M191 55h96v65h-96zM205 76h68m-68 11h54m-54 11h60"
            fill="var(--figure-bg)"
            data-ink="counterpart"
          />
        </>
      )}
      {name === "search" && (
        <>
          <path d="M43 37h394l-74 44H117z" fill="currentColor" opacity=".14" />
          <path d="M66 56h348l-80 44H146zM112 96h256l-69 41H181z" data-ink="counterpart" />
          <path d="m199 138 41 25 41-25m-41-77v47m-8-8 8 8 8-8" />
          <circle cx="131" cy="37" r="6" fill="currentColor" />
          <circle cx="240" cy="37" r="6" fill="currentColor" />
          <circle cx="349" cy="37" r="6" fill="currentColor" />
        </>
      )}
      {name === "migration" && (
        <>
          <path
            data-ink="counterpart"
            d="M32 48c0-25 89-25 89 0s-89 25-89 0v65c0 25 89 25 89 0V48M32 81c0 25 89 25 89 0"
          />
          <path d="M121 82h130m-14-9 14 9-14 9m24-48h76v78h-76zm114 0h76v78h-76zm-38 19h38m-38 30h38" />
          <path opacity=".55" d="M262 58h74m-74 17h74m-74 17h74m40-34h74m-74 17h74m-74 17h74" />
          <circle cx="186" cy="82" r="5" fill="currentColor" />
        </>
      )}
      {name === "mentorship" && (
        <>
          <path opacity=".45" d="M31 70v65h419m-319-65v65m106-65v65m106-65v65" />
          <path d="M31 108h98V84h105V59h106V35h110m-17-10 17 10-17 10" />
          <circle cx="129" cy="84" r="6" fill="currentColor" />
          <circle cx="234" cy="59" r="6" fill="currentColor" />
          <circle cx="340" cy="35" r="6" fill="currentColor" />
        </>
      )}
      {name === "deploy" && (
        <>
          <path d="M54 54h96v65H54zm142 0h96v65h-96zm142 0h96v65h-96zM150 87h46m96 0h46" />
          <path
            opacity=".5"
            d="M69 70h64m-64 12h48m-48 15h32m107-27h64m-64 12h48m-48 15h32m107-27h64m-64 12h48m-48 15h32"
          />
          <path d="M392 119v21H105v-21m-6 8 6-8 6 8" strokeDasharray="4 5" />
        </>
      )}
    </svg>
  );
}
