import MailCore from "react-native-mailcore";

export const fetchInboxMessages = async () => {
  try {
    const imapConfig = {
      hostname: "mail.msrautomation.com",
      port: 993,
      username: "sales@msrautomation.com",
      password: "Thir@n360@i",
      connectionType: "tls"
    };

    // Connect
    const session = await MailCore.connectIMAP(imapConfig);

    // Select Inbox
    await session.select("INBOX");

    // Fetch latest 20 mails
    const messages = await session.fetchMessages({
      requestKind: "headers",
      folder: "INBOX",
      range: { start: 1, end: 20 }
    });

    return messages;

  } catch (error) {
    console.log("IMAP Error:", error);
    throw error;
  }
};
