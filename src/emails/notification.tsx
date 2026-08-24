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

interface NotificationEmailProps {
  title: string;
  message: string;
  meta?: string;
}

export function NotificationEmail({
  title,
  message,
  meta,
}: NotificationEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{title}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{title}</Heading>
          <Text style={text}>{message}</Text>
          {meta && <Text style={metaStyle}>{meta}</Text>}
          <Hr style={hr} />
          <Text style={footer}>InboxMailer · Reliable delivery</Text>
        </Container>
      </Body>
    </Html>
  );
}

export default NotificationEmail;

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
  margin: "0 0 16px",
};

const metaStyle = {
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
