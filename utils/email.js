 const nodemailer =require ("nodemailer");

 module.exports=async function sendEmail({to,subject ,html}) {
    let transporter;
    if(process.env.ETHEREAL_USER && process.env.ETHEREAL_PASS){
        transporter =nodemailer.createTransport({
            host:"smtp.ethereal.email",
            port :587,
            auth :{
                user:process.env.ETHEREAL_USER,
                pass:process.env.ETHEREAL_PASS
            }
        });
    }
        else {
            const testAccount =await nodemailer.createTestAccount();
            transporter =nodemailer.createTransport({
                host:"smtp.ethereal.email",
                port:587,
                auth :{
                    user:testAccount.user,
                    pass:testAccount.pass
                }
            });
        }
        const fromAddress =process.env.EMAIL_FROM || 'no-reply@example.com';
        const info =await transporter.sendMail({
            from :`"No reply " <${fromAddress}`,
            to,
            subject,
            html
        });
        const previewUrl =nodemailer.getTestMessageUrl(info) || null ;
        return {info ,previewUrl};
 };