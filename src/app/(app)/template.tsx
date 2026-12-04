/** Recriado a cada troca de página: faz a página nova entrar com um leve fade. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="anima-pagina">{children}</div>
}
