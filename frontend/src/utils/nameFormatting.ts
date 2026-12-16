export const capitalizeWords = (value: string): string =>
  value
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .map((word) =>
      word
        .split(/([-’'])/)
        .map((part) => {
          if (part === "-" || part === "'" || part === "’") return part;
          return part.charAt(0).toLocaleUpperCase() + part.slice(1).toLocaleLowerCase();
        })
        .join("")
    )
    .join(" ");