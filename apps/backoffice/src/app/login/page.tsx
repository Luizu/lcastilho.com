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
    <main
      style={{
        minHeight: "96vh",
        display: "grid",
        placeItems: "center",
        background: "#141416",
        color: "#eee9de",
        fontFamily: "system-ui",
      }}
    >
      <section
        style={{
          width: "min(85vw, 29rem)",
          padding: "2rem",
          border: "1px solid #343137",
          borderRadius: "1rem",
        }}
      >
        <p style={{ color: "#e6a86e", fontSize: ".8rem" }}>LUIZ CASTILHO / ÁREA PRIVADA</p>
        <h1>Backoffice</h1>
        <p>Entre com sua conta do GitHub para trabalhar nos artigos e acompanhar o portfólio.</p>
        {available ? (
          <form action={login}>
            <button type="submit">Entrar com GitHub</button>
          </form>
        ) : (
          <p>Login indisponível neste ambiente.</p>
        )}
      </section>
    </main>
  );
}
