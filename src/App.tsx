import { useEffect, useState } from "react";
import Calendar from "./components/Calendar";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import MusicButton from "./components/MusicButton";
import MusicGate from "./components/MusicGate";
import Share from "./components/Share";
import { readParams } from "./lib/card";
import { SoundProvider } from "./lib/sound";

export default function App() {
  // Имя получателя, подпись, постскриптум и текст пожелания приходят в ссылке
  const [params] = useState(readParams);

  useEffect(() => {
    document.title = params.to
      ? `${params.to}, с Новым годом! — открытка`
      : "С Новым 2027 годом! — открытка";
  }, [params.to]);

  return (
    <SoundProvider>
      <main>
        <Hero params={params} />
        <Calendar />
        <Share />
      </main>
      <Footer />
      <MusicButton variant="floating" />
      <MusicGate to={params.to} />
    </SoundProvider>
  );
}
