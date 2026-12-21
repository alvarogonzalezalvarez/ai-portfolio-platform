/** @type {import("stylelint").Config} */
export default {
  extends: ["stylelint-config-standard", "stylelint-config-html/astro"],
  plugins: ["stylelint-declaration-strict-value"],
  rules: {
    // Colors, spacing and type come from src/styles/tokens.css, never from literals.
    "scale-unlimited/declaration-strict-value": [
      [
        "/color$/",
        "background",
        "fill",
        "stroke",
        "/^margin/",
        "/^padding/",
        "/gap$/",
        "font-size",
        "font-family",
      ],
      {
        ignoreValues: ["0", "auto", "none", "inherit", "transparent", "currentcolor"],
        disableFix: true,
      },
    ],
  },
  overrides: [
    {
      files: ["src/styles/tokens.css"],
      rules: { "scale-unlimited/declaration-strict-value": null },
    },
  ],
};
