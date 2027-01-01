import { sendMail } from "../services/emailService.js";

export const submitContactForm = async (req, res) => {
  try {
    const { name, email, phone, location, company, message, attachment } = req.body;

    // Validate required fields
    if (!name || !email || !phone || !message) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields"
      });
    }

    // Optional BOM file (Excel/CSV) sent as base64 in JSON. Accept only spreadsheet types and cap the
    // size so a bad or oversized upload can never block a genuine enquiry from going out.
    const attachments = [];
    let bomNote = "";
    if (attachment && typeof attachment.content === "string" && attachment.filename) {
      const allowed = /\.(xlsx|xls|csv)$/i.test(attachment.filename);
      const approxBytes = Math.ceil((attachment.content.length * 3) / 4);
      if (allowed && approxBytes <= 5 * 1024 * 1024) {
        attachments.push({ filename: attachment.filename, content: attachment.content });
        bomNote = `<p><b>BOM attached:</b> ${attachment.filename}</p>`;
      }
    }

    // Await email sending so Cloudflare Worker does not freeze before HTTP fetch completes
    await sendMail({
      req,
      to: "sales@miraitechnologies.net",
      cc: [
        "akshat99055@gmail.com",
        "errorr990551@gmail.com",
      ],
      subject: attachments.length
        ? "New BOM / Bulk-Quote Request - MIRAI"
        : "New Contact Us Enquiry - MIRAI",
      html: `
        <h2>${attachments.length ? "New BOM / Bulk-Quote Request" : "New Contact Enquiry"}</h2>
        <p><b>Name:</b> ${name}</p>
        <p><b>Email:</b> ${email}</p>
        <p><b>Phone:</b> ${phone}</p>
        <p><b>Location:</b> ${location || "Not Provided"}</p>
        <p><b>Company:</b> ${company}</p>
        <p><b>Message:</b><br/>${message}</p>
        ${bomNote}
      `,
      attachments,
    });

    return res.status(200).json({ 
      success: true, 
      message: "Message sent! Our team will get back to you shortly." 
    });

  } catch (err) {
    console.error("Contact form processing error:", err);
    return res.status(500).json({ 
      success: false, 
      message: err.message || "Something went wrong. Please try again later." 
    });
  }
};
