export default function Footer() {
  return (
    // Отступ снизу — чтобы плавающая кнопка музыки ничего не закрывала
    <footer className="bg-night-950 px-5 pt-14 pb-28 text-center text-paper sm:px-8">
      <p className="font-script text-4xl leading-none sm:text-5xl">До встречи в&nbsp;новом году!</p>
      <p className="mx-auto mt-5 max-w-md text-[0.9375rem] leading-relaxed text-pretty text-paper/75">
        По&nbsp;восточному календарю 2027-й — год Огненной Козы. Пусть бодается только
        с&nbsp;неприятностями.
      </p>
      <a
        href="#card"
        className="mt-6 inline-block rounded-sm py-2 text-[0.9375rem] font-medium underline decoration-paper/40 decoration-1 underline-offset-[6px] transition-colors hover:decoration-lamp"
      >
        Вернуться к открытке
      </a>
    </footer>
  );
}
