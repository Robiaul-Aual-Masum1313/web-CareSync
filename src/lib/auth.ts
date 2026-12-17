import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

export const auth = createAuthClient({
  plugins: [jwtClient(), inferAdditionalFields({
    user: { role: { type: "string", required: false } },
  })],
});
