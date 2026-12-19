import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    ignores: [
      ".next/**",
      "out/**",
      "node_modules/**",
      "public/**",
      "mohitvirli.github.io-master/**",
      "portfolio-itom-main/**",
    ],
  },
  {
    rules: {
      "react-hooks/immutability": "off",
      "@next/next/no-img-element": "off",
    },
  },
];

export default eslintConfig;
