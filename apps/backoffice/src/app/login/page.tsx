import { BrandLogo } from "@portfolio/design-system";
import "./login.css";
import { redirect } from "next/navigation";
import { getAdminActor, isConfiguredAuthHost } from "@/modules/auth/access";
import { signIn } from "@/modules/auth/config";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getAdminActor()) redirect("/articles");
  const available = await isConfiguredAuthHost();
  async function login() {
    "use server";
    if (!(await isConfiguredAuthHost())) return;
    await signIn("github", { redirectTo: "/articles" });
  }

  return (
    <main className="loginScreen">
      <header className="loginMasthead">
        <BrandLogo tone="dark" />
        <span>Painel privado</span>
      </header>
      <section className="loginCard" aria-labelledby="login-heading">
        <p className="loginLabel">Acesso do proprietário</p>
        <h1 id="login-heading">
          Backoffice<span>.</span>
        </h1>
        <p>
          Entre com sua conta do GitHub para editar artigos e acompanhar as métricas do portfólio.
        </p>
        {available ? (
          <form action={login}>
            <button type="submit">
              Entrar com GitHub <span aria-hidden="true">↗</span>
            </button>
          </form>
        ) : (
          <p className="loginUnavailable" role="status">
            Login indisponível neste ambiente.
          </p>
        )}
      </section>
      <footer className="loginFooter">Portfólio de Luiz Castilho</footer>
    </main>
  );
}
