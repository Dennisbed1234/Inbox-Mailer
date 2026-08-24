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

export interface NotificationEmailProps {
  title: string;
  message: string;
  meta?: string;
  brandName?: string;
  logoUrl?: string;
  primaryColor?: string;
  footerText?: string;
  supportUrl?: string;
  previewText?: string;
}

export function NotificationEmail({
  title,
  message,
  meta,
  brandName = brand.name,
  logoUrl,
  primaryColor = brand.primary,
  footerText,
  supportUrl,
  previewText,
}: NotificationEmailProps) {
  const preview = previewText || title;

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

            <Heading style={emailStyles.h1}>{title}</Heading>

            <Text style={emailStyles.text}>{message}</Text>

            {meta && <Text style={emailStyles.muted}>{meta}</Text>}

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

export default NotificationEmail;
