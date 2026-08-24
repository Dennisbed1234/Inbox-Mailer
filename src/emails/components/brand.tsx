import {
  Column,
  Img,
  Link,
  Row,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

export const brand = {
  name: "InboxMailer",
  tagline: "Reliable delivery",
  primary: "#7c3aed", // violet-600
  primaryHover: "#6d28d9",
  background: "#0b0b10",
  card: "#111114",
  text: "#e4e4e7",
  muted: "#a1a1aa",
  border: "#27272a",
  url: "https://github.com/Dennisbed1234/Inbox-Mailer",
};

interface BrandHeaderProps {
  brandName?: string;
  logoUrl?: string;
  primaryColor?: string;
}

export function BrandHeader({
  brandName = brand.name,
  logoUrl,
  primaryColor = brand.primary,
}: BrandHeaderProps) {
  return (
    <Section style={{ padding: "0 0 24px" }}>
      <Row>
        <Column>
          {logoUrl ? (
            <Img
              src={logoUrl}
              width="40"
              height="40"
              alt={brandName}
              style={{ borderRadius: "8px", display: "block" }}
            />
          ) : (
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                backgroundColor: primaryColor,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontWeight: 700,
                fontSize: "18px",
              }}
            >
              {brandName.charAt(0).toUpperCase()}
            </div>
          )}
        </Column>
        <Column align="right">
          <Text
            style={{
              color: primaryColor,
              fontSize: "13px",
              fontWeight: 600,
              letterSpacing: "0.5px",
              textTransform: "uppercase",
              margin: 0,
            }}
          >
            {brandName}
          </Text>
        </Column>
      </Row>
    </Section>
  );
}

interface BrandFooterProps {
  brandName?: string;
  footerText?: string;
  supportUrl?: string;
}

export function BrandFooter({
  brandName = brand.name,
  footerText = brand.tagline,
  supportUrl,
}: BrandFooterProps) {
  return (
    <Section style={{ paddingTop: "24px" }}>
      <Text
        style={{
          color: brand.muted,
          fontSize: "12px",
          lineHeight: "1.5",
          margin: "0 0 8px",
        }}
      >
        {footerText}
      </Text>
      <Text
        style={{
          color: brand.muted,
          fontSize: "12px",
          margin: 0,
        }}
      >
        {brandName}
        {supportUrl && (
          <>
            {" · "}
            <Link href={supportUrl} style={{ color: brand.primary }}>
              Support
            </Link>
          </>
        )}
      </Text>
    </Section>
  );
}

export const emailStyles = {
  main: {
    backgroundColor: brand.background,
    fontFamily:
      '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
  },
  container: {
    margin: "0 auto",
    padding: "40px 24px",
    maxWidth: "560px",
  },
  card: {
    backgroundColor: brand.card,
    borderRadius: "16px",
    padding: "32px 28px",
    border: `1px solid ${brand.border}`,
  },
  h1: {
    color: "#ffffff",
    fontSize: "24px",
    fontWeight: "700" as const,
    margin: "0 0 12px",
    lineHeight: "1.3",
  },
  text: {
    color: brand.text,
    fontSize: "15px",
    lineHeight: "1.65",
    margin: "0 0 16px",
  },
  muted: {
    color: brand.muted,
    fontSize: "13px",
    lineHeight: "1.5",
    margin: "0 0 8px",
  },
  button: {
    backgroundColor: brand.primary,
    borderRadius: "999px",
    color: "#ffffff",
    fontSize: "14px",
    fontWeight: "600" as const,
    textDecoration: "none",
    textAlign: "center" as const,
    display: "inline-block",
    padding: "12px 28px",
  },
  hr: {
    borderColor: brand.border,
    margin: "28px 0 16px",
  },
};
