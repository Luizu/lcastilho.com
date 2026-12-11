export interface AppHealth {
  readonly status: "ok";
  readonly app: "luiz-castilho-portfolio";
}

export function getAppHealth(): AppHealth {
  return {
    status: "ok",
    app: "luiz-castilho-portfolio",
  };
}
