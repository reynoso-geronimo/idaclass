import Transferencia from "./transferencia";

export const metadata = {
  title: "Datos para transferir | IdaClass Academy",
  robots: { index: false },
};

export default async function Page({ searchParams }) {
  const { inscripcion } = await searchParams;
  return <Transferencia inscripcion={inscripcion} />;
}
