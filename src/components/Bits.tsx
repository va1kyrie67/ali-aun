export const Petal = ({ m = '#fff' }: { m?: string }) => (
  <svg viewBox="0 0 20.4 20.4" aria-hidden>
    {([[0, 0, 0, 1], [10.4, 0, 90, 0], [0, 10.4, 270, 0], [10.4, 10.4, 180, 1]] as const).map(([x, y, r, l], i) => <path key={i} transform={`translate(${x} ${y}) rotate(${r} 5 5)`} fill={l ? '#d4ff00' : m} d="M0 0H5A5 5 0 0 1 10 5V5A5 5 0 0 1 5 10H5A5 5 0 0 1 0 5Z" />)}
  </svg>
);
export const Arrow = () => <svg className="arr" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M1 9L8.6 1.4M2.2 1.3H8.7V7.8" /></svg>;
