// Simulação console, sem API real. Uma linha por título: ID status dias.
// Status: aberto ou pago; dias: inteiro não negativo. Fim da entrada ou linha
// vazia encerra a leitura. Preserve a ordem recebida dos IDs selecionados.
// Corrija os dois operadores da regra: combinação de critérios e limite de dias.
export const billingStarter: string = `using System;
using System.Collections.Generic;

class Program
{
    static void Main()
    {
        var selecionados = new List<int>();
        string linha;
        while ((linha = Console.ReadLine()) != null && linha.Trim() != "")
        {
            string[] campos = linha.Split(' ', StringSplitOptions.RemoveEmptyEntries);
            int id = int.Parse(campos[0]);
            string status = campos[1];
            int dias = int.Parse(campos[2]);

            if (status == "aberto" || dias >= 30)
            {
                selecionados.Add(id);
            }
        }
        Console.WriteLine("200 [" + string.Join(",", selecionados) + "]");
    }
}
`;

export const billingCases: { input: string; output: string; hint: string }[] = [
  { input: '201 aberto 31\n202 pago 45\n203 aberto 30\n', output: '200 [201]',
    hint: 'Somente #201 está aberto E tem mais de 30 dias. #202 foi pago e #203 está no limite.' },
  { input: '203 aberto 30\n', output: '200 []',
    hint: 'Exatamente 30 dias ainda não é mais de 30: a comparação deve excluir a igualdade.' },
  { input: '202 pago 45\n', output: '200 []',
    hint: 'Um título pago não entra na fila, mesmo com 45 dias. Exija os dois critérios ao mesmo tempo.' },
  { input: '204 aberto 60\n205 aberto 2\n201 aberto 31\n206 pago 90\n', output: '200 [204,201]',
    hint: 'Selecione os abertos acima de 30 dias e preserve a ordem de entrada: #204 antes de #201.' },
];
