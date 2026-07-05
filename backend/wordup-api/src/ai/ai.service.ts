import { Injectable } from '@nestjs/common';

@Injectable()
export class AiService {
  async explainWord(word: string) {
    const normalizedWord = word.trim();

    return {
      word: normalizedWord,
      explanationVi: `"${normalizedWord}" la phan giai thich mock bang tieng Viet. Hieu don gian day la mot tu tieng Anh can duoc ghi nho qua ngu canh va vi du quen thuoc.`,
      examples: [
        {
          english: `I saw the word "${normalizedWord}" in my lesson today.`,
          vietnamese: `Hom nay minh thay tu "${normalizedWord}" trong bai hoc.`,
        },
        {
          english: `Try using "${normalizedWord}" in your own sentence tonight.`,
          vietnamese: `Hay thu dung tu "${normalizedWord}" trong cau cua rieng minh toi nay.`,
        },
      ],
      tip: `Lap lai tu "${normalizedWord}" cung 2 vi du ngan va lien he voi mot tinh huong quen thuoc de nho lau hon.`,
    };
  }
}
