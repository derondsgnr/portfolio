/** Each word of a title rises a moment after the one before it. */
export const Words = ({ text, from }: { text: string; from: number }) =>
  text.split(" ").map((word, i) => (
    <span key={i}>
      {i > 0 && " "}
      <span className="rise" style={{ animationDelay: `${from + i * 45}ms` }}>
        {word}
      </span>
    </span>
  ));
