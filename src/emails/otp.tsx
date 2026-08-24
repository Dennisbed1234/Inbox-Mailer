import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Text,
} from "@react-email/components";
import * as React from "react";

interface OtpEmailProps {
  code: string;
  expiresInMinutes?: number;
}

export function OtpEmail({
  code,
  expiresInMinutes = 10,
}: OtpEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Your verification code: {code}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Verification code</Heading>
          <Text style={text}>
            Use the code below to complete your action. It expires in{" "}
            {expiresInMinutes} minutes.
          </Text>
          <Text style={codeStyle}>{code}</Text>
          <Text style={hint}>
            If you didn't request this, you can safely ignore this email.
          </Text>
          <Hr style={hr} />
          <Text style={footer}>InboxMailer · Reliable delivery</Text>
        </Container>
      </Body>
    </Html>
  );
}

export default OtpEmail;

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
  fontSize: "22px",
  fontWeight: "700",
  margin: "0 0 12px",
};

const text = {
  color: "#cbd5e1",
  fontSize: "15px",
  lineHeight: "1.6",
  margin: "0 0 20px",
};

const codeStyle = {
  color: "#a78bfa",
  fontSize: "32px",
  fontWeight: "700",
  letterSpacing: "8px",
  textAlign: "center" as const,
  margin: "24px 0",
};

const hint = {
  color: "#a1a1aa",
  fontSize: "13px",
  margin: "0 0 8px",
};

const hr = {
  borderColor: "#27272a",
  margin: "28px 0 16px",
};

const footer = {
  color: "#71717a",
  fontSize: "12px",
  margin: "0",
};
