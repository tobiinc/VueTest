export default {
  extends: ["stylelint-config-standard"],
  files: ["src/**/*.css"],
  rules: {
    // Die Preview- und CMS-Klassen verwenden die etablierte BEM-Schreibweise.
    "selector-class-pattern": null,
  },
};
