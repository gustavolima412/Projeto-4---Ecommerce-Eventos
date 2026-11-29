import { injectable } from 'inversify';
import { IMailProvider } from './IMailProvider';

//Provider utilizado no modo test.
//Exibe o conteúdo do e-mail no console.
@injectable()
export class ConsoleMailProvider implements IMailProvider {
  async sendMail(to: string, subject: string, text: string, html: string) {
    console.log('----- E-MAIL (modo test) -----');
    console.log(`Para: ${to}`);
    console.log(`Assunto: ${subject}`);
    console.log(text);
    console.log('------------------------------');
    return null; 
  }
}
