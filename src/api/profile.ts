// There is no dedicated "get profile" endpoint on the backend — the OTP
// verify response IS the profile, and it's kept in the app store after
// login. This file only covers the update side; kept separate from auth.ts
// per the requested api/ layout so "profile" reads as its own concern.
export { updateProfile } from "./auth";
