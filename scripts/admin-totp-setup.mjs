#!/usr/bin/env node
import { authenticator } from "otplib";

const secret = authenticator.generateSecret();
const issuer = "OPEN SARL";
const account = "brand-documents-admin";

console.log("Add these to your deployment environment:\n");
console.log(`ADMIN_TOTP_SECRET=${secret}`);
console.log(`ADMIN_SESSION_SECRET=${authenticator.generateSecret(32)}\n`);
console.log("Authenticator setup (otpauth URI):\n");
console.log(authenticator.keyuri(account, issuer, secret));
console.log("\nScan the URI with your authenticator app or enter the base32 secret manually.");