import { useEffect, useState } from "react";
import Calendar from "./components/Calendar";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import Share from "./components/Share";
import { readParams } from "./lib/card";

export default function App() {
  // Имя получателя, подпись и постскриптум приходят в ссылке
  const [params] = useState(readParams);

  useEffect(() => {
    document.title = params.to
      ? `${params.to}, с Новым годом! — открытка`
      : "С Новым 2027 годом! — открытка";
  }, [params.to]);

  return (
    <>
      <main>
        <Hero params={params} />
        <Calendar />
        <Share />
      </main>
      <Footer />
    </>
  );
}
