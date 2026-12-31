const P = {
  home: "M12 3l10 9h-3v9h-5v-6h-4v6H5v-9H2z",
  user: "M12 12a5 5 0 100-10 5 5 0 000 10zm0 2c-5 0-9 2.500-9 6v2h18v-2c0-3.500-4-6-9-6z",
  lock: "M6 10V7a6 6 0 0112 0v3h2v12H4V10zm3 0h6V7a3 3 0 00-6 0z",
  help: "M12 2a9 9 0 00-9 9v7h5v-7H5a7 7 0 0114 0h-3v7h3v1h-6v3h8V11a9 9 0 00-9-9z",
  out: "M3 3h10v5h-2V5H5v14h6v-3h2v5H3zm13 4l5 5-5 5v-4H9v-2h7z",
  job: "M9 3h6v4h7v14H2V7h7zm2 2v2h2V5z",
  book: "M5 2h15v20H5a2 2 0 01-2-2V4a2 2 0 012-2zm0 16v2h13v-2zm3-12v2h8V6z",
  star: "M12 2l3 7 7 .5-5.500 4.500 2 7.500-6.500-4-6.500 4 2-7.500L2 9.500 9 9z",
  crown: "M3 7l5 4 4-7 4 7 5-4-2 11H5zM5 20h14v2H5z",
  phone: "M6 2l4 5-2 3c1.5 3 3 4.5 6 6l3-2 5 4-3 4C10 22 2 14 2 5z",
  gear: "M10 2h4l.5 3 2 1 2.800-1.500 2 3.500-2.300 2v4l2.300 2-2 3.500-2.800-1.500-2 1-.5 3h-4l-.5-3-2-1-2.800 1.500-2-3.500 2.300-2v-4L2.700 8l2-3.500L7.500 6l2-1zM12 9a3 3 0 100 6 3 3 0 000-6z",
  bulb: "M12 2a7 7 0 00-4 12.700V17h8v-2.300A7 7 0 0012 2zM9 19h6v1.500L13.500 22h-3L9 20.500z",
  clock: "M12 2a10 10 0 100 20 10 10 0 000-20zm1 5v5l4 2-1 2-5-3V7z",
};
export default function Icon({ n, s = 22 }: { n: keyof typeof P; s?: number }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path d={P[n]} /></svg>;
}
