import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({

    service: "gmail",

    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD
    }

});
transporter.verify((error, success) => {
    if (error) {
        console.log("Email connection failed:", error);
    } else {
        console.log("Email server is ready!");
    }
});
export default transporter;