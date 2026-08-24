import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";
import {
  BrandHeader,
  BrandFooter,
  brand,
  emailStyles,
} from "./components/brand";

export interface OtpEmailProps {
  code: string;
  expiresInMinutes?: number;
  brandName?: string;
  logoUrl?: string;
  primaryColor?: string;
  footerText?: string;
  supportUrl?: string;
  previewText?: string;
}

export function OtpEmail({
  code,
  expiresInMinutes = 10,
  brandName = brand.name,
  logoUrl,
  primaryColor = brand.primary,
  footerText,
  supportUrl,
  previewText,
}: OtpEmailProps) {
  const preview = previewText || `Your verification code: ${code}`;

  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={emailStyles.main}>
        <Container style={emailStyles.container}>
          <Section style={emailStyles.card}>
            <BrandHeader
              brandName={brandName}
              logoUrl={logoUrl}
              primaryColor={primaryColor}
            />

            <Heading style={emailStyles.h1}>Verification code</Heading>

            <Text style={emailStyles.text}>
              Use the code below to complete your action. It expires in{" "}
              {expiresInMinutes} minutes.
            </Text>

            <Section style={{ textAlign: "center", margin: "28px 0" }}>
              <Text
                style={{
                  color: primaryColor,
                  fontSize: "36px",
                  fontWeight: 700,
                  letterSpacing: "10px",
                  margin: 0,
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                }}
              >
                {code}
              </Text>
            </Section>

            <Text style={emailStyles.muted}>
              If you didn't request this, you can safely ignore this email.
            </Text>

            <Hr style={emailStyles.hr} />

            <BrandFooter
              brandName={brandName}
              footerText={footerText}
              supportUrl={supportUrl}
            />
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export default OtpEmail;
