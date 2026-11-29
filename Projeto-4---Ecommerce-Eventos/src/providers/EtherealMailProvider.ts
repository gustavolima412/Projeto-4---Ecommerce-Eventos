import { injectable } from 'inversify';
import nodemailer from 'nodemailer';
import { IMailProvider } from './IMailProvider';
import { getMailClient } from '../lib/mail';

//@injectable permite que o container crie esta classe.
//Envia e-mails pelo Ethereal no modo dev.
@injectable()
export class EtherealMailProvider implements IMailProvider {
  async sendMail(to: string, subject: string, text: string, html: string) {
    const mailer = await getMailClient();

    const info = await mailer.sendMail({
      from: '"DevStore" <noreply@devstore.com>',
      to: to,
      subject: subject,
      text: text,
      html: html,
    });

    //Link para visualizar o e-mail enviado no Ethereal.
    return nodemailer.getTestMessageUrl(info);
  }
}
