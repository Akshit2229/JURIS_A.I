import { superdevClient } from "@/lib/superdev/client";

export const ChatSession = superdevClient.entity("ChatSession");
export const LegalDocument = superdevClient.entity("LegalDocument");
export const LegalSection = superdevClient.entity("LegalSection");
export const User = superdevClient.auth;
