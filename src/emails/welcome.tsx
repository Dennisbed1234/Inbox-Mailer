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

interface WelcomeEmailProps {
  name?: string;
  actionUrl?: string;
}

export function WelcomeEmail({
  name = "there",
  actionUrl = "https://example.com",
}: WelcomeEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Welcome to InboxMailer</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Welcome{name ? `, ${name}` : ""}!</Heading>
          <Text style={text}>
            Thanks for joining. Your account is ready and you can start sending
            reliable emails that land in the inbox.
          </Text>
          <Section style={buttonContainer}>
            <Button style={button} href={actionUrl}>
              Get started
            </Button>
          </Section>
          <Hr style={hr} />
          <Text style={footer}>InboxMailer · Reliable delivery</Text>
        </Container>
      </Body>
    </Html>
  );
}

export default WelcomeEmail;

const main = {
  backgroundColor: "#0b0b10",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
};

const container = {
  margin: "0 auto",
  padding: "32px 24px",
  maxWidth: "560px",
};

const h1 = {
  color: "#ffffff",
  fontSize: "24px",
  fontWeight: "700",
  margin: "0 0 16px",
};

const text = {
  color: "#cbd5e1",
  fontSize: "15px",
  lineHeight: "1.6",
  margin: "0 0 24px",
};

const buttonContainer = {
  textAlign: "center" as const,
  margin: "24px 0",
};

const button = {
  backgroundColor: "#7c3aed",
  borderRadius: "999px",
  color: "#ffffff",
  fontSize: "14px",
  fontWeight: "600",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "inline-block",
  padding: "12px 24px",
};

const hr = {
  borderColor: "#27272a",
  margin: "32px 0 16px",
};

const footer = {
  color: "#71717a",
  fontSize: "12px",
  margin: "0",
};
