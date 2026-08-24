import {
  Body,
  Button,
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

export interface WelcomeEmailProps {
  name?: string;
  actionUrl?: string;
  actionLabel?: string;
  brandName?: string;
  logoUrl?: string;
  primaryColor?: string;
  footerText?: string;
  supportUrl?: string;
  previewText?: string;
}

export function WelcomeEmail({
  name = "there",
  actionUrl = brand.url,
  actionLabel = "Get started",
  brandName = brand.name,
  logoUrl,
  primaryColor = brand.primary,
  footerText,
  supportUrl,
  previewText,
}: WelcomeEmailProps) {
  const preview = previewText || `Welcome to ${brandName}`;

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

            <Heading style={emailStyles.h1}>
              Welcome{name ? `, ${name}` : ""}!
            </Heading>

            <Text style={emailStyles.text}>
              Thanks for joining {brandName}. Your account is ready — you can
              now send reliable emails that land in the inbox.
            </Text>

            <Section style={{ textAlign: "center", margin: "28px 0 8px" }}>
              <Button
                style={{ ...emailStyles.button, backgroundColor: primaryColor }}
                href={actionUrl}
              >
                {actionLabel}
              </Button>
            </Section>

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

export default WelcomeEmail;
