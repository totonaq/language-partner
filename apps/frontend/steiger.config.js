import fsd from "@feature-sliced/steiger-plugin";
import { defineConfig } from "steiger";

export default defineConfig([
  ...fsd.configs.recommended,
  {
    rules: {
      // `insignificant-slice` flags any slice referenced from only one place.
      // On an app where every screen still exists in a single copy that fires
      // on almost every honest slice (entities/mistake, features/send-message,
      // …), so the whole report stays red and stops being read. Re-enable once
      // there are enough screens for the reference count to mean something.
      "fsd/insignificant-slice": "off",
    },
  },
]);
