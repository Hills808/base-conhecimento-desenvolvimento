// Simulação console: quantidades inteiras não negativas, uma por linha.
// Há dois defeitos: a igualdade na condição e o cálculo das unidades faltantes.
// Os códigos 200/409 são apenas texto; nenhuma API ou estoque real é acessado.
export const stockStarter: string = `using System;

class Program
{
    static void Main()
    {
        int quantidade = int.Parse(Console.ReadLine()!);
        int estoque = int.Parse(Console.ReadLine()!);

        if (quantidade >= estoque)
        {
            int faltam = estoque - quantidade;
            Console.WriteLine($"409 faltam={faltam}");
        }
        else
        {
            int saldo = estoque - quantidade;
            Console.WriteLine($"200 saldo={saldo}");
        }
    }
}
`;

export const stockCases: { input: string; output: string; hint: string }[] = [
  { input: '8\n5\n', output: '409 faltam=3',
    hint: 'O pedido supera o estoque: faltam 8 − 5 unidades. A falta deve ser positiva.' },
  { input: '5\n5\n', output: '200 saldo=0',
    hint: 'Com pedido igual ao estoque, é possível separar tudo. O saldo é zero.' },
  { input: '3\n5\n', output: '200 saldo=2',
    hint: 'O pedido cabe no estoque. Subtraia a quantidade pedida do estoque disponível.' },
  { input: '4\n12\n', output: '200 saldo=8',
    hint: 'Confira outro saldo: depois de separar 4 das 12 unidades, restam 8.' },
];
