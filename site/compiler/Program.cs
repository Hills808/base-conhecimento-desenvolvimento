using System.Globalization;
using System.Reflection;
using System.Runtime.InteropServices.JavaScript;
using System.Runtime.Versioning;
using System.Text;
using System.Text.Json;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;

[assembly: SupportedOSPlatform("browser")]
public static partial class Curva
{
    static void Main() { }

    static readonly Assembly Host = typeof(Curva).Assembly;
    static readonly MetadataReference[] References = Host.GetManifestResourceNames()
        .Where(name => name.StartsWith("refs.", StringComparison.Ordinal))
        .Select(name => MetadataReference.CreateFromStream(Host.GetManifestResourceStream(name)!))
        .ToArray();

    // Console.SetIn is unavailable on WebAssembly. Provide a fresh, finite
    // keyboard per case with the usual ReadLine semantics, including EOF.
    static readonly SyntaxTree Portal = CSharpSyntaxTree.ParseText("""
        internal static class PainelDeEntrada {
            public static string[] Lines = [];
            public static int Cursor;
            public static string? ReadLine() => Cursor < Lines.Length ? Lines[Cursor++] : null;
        }
        """);
    sealed class RedirectInput : CSharpSyntaxRewriter
    {
        public override SyntaxNode? VisitMemberAccessExpression(Microsoft.CodeAnalysis.CSharp.Syntax.MemberAccessExpressionSyntax node)
        {
            if (node.Name.Identifier.Text == "ReadLine"
                && node.Expression.ToString() is "Console" or "System.Console" or "global::System.Console")
                return node.WithExpression(SyntaxFactory.IdentifierName("PainelDeEntrada").WithTriviaFrom(node.Expression));
            return base.VisitMemberAccessExpression(node);
        }
    }
    static readonly SyntaxTree Imports = CSharpSyntaxTree.ParseText(
        "global using System; global using System.Collections.Generic; global using System.Linq;");
    static byte[]? program;

    static string Error(string message, int? line = null, string output = "") =>
        JsonSerializer.Serialize(new { output, error = message, line });

    [JSExport]
    public static string Compile(string source)
    {
        program = null;
        if (source.Length is 0 or > 8000) return Error("Escreva de 1 a 8.000 caracteres.");
        var original = CSharpSyntaxTree.ParseText(source, path: "Programa.cs");
        var syntax = original.WithRootAndOptions(new RedirectInput().Visit(original.GetRoot())!, original.Options);
        var compilation = CSharpCompilation.Create("Exercicio", [Imports, Portal, syntax], References,
            new CSharpCompilationOptions(OutputKind.ConsoleApplication, concurrentBuild: false));
        using var result = new MemoryStream();
        var emit = compilation.Emit(result);
        if (!emit.Success)
        {
            var issue = emit.Diagnostics.First(d => d.Severity == DiagnosticSeverity.Error);
            return Error($"{issue.Id}: {issue.GetMessage(CultureInfo.InvariantCulture)}",
                issue.Location.IsInSource ? issue.Location.GetLineSpan().StartLinePosition.Line + 1 : null);
        }
        program = result.ToArray();
        return "";
    }

    [JSExport]
    public static string Run(string input)
    {
        if (program is null || input.Length > 2000) return Error("Confira o código e a entrada.");
        var buffer = new Output();
        using var reader = new StringReader(input);
        try
        {
            Console.SetOut(buffer);
            Console.SetError(buffer);
            var assembly = Assembly.Load(program);
            var portal = assembly.GetType("PainelDeEntrada")!;
            var lines = new List<string>();
            while (reader.ReadLine() is { } line) lines.Add(line);
            portal.GetField("Lines")!.SetValue(null, lines.ToArray());
            portal.GetField("Cursor")!.SetValue(null, 0);
            var start = assembly.EntryPoint!;
            start.Invoke(null, start.GetParameters().Length == 0 ? null : [Array.Empty<string>()]);
            return JsonSerializer.Serialize(new { output = buffer.ToString() });
        }
        catch (Exception failure)
        {
            var reason = failure.GetBaseException() switch
            {
                DivideByZeroException => "O divisor é zero. Confira o valor antes de dividir.",
                IndexOutOfRangeException or ArgumentOutOfRangeException => "Essa posição não existe. A primeira é 0 e a última é o tamanho menos 1.",
                FormatException => "A entrada não tem o formato esperado. Confira o valor antes de convertê-lo.",
                OverflowException => "O número ficou fora do intervalo que o tipo aceita.",
                ArgumentNullException or NullReferenceException => "Faltou um valor. Confira se há uma linha de entrada para cada leitura.",
                OutputLimitException => "A saída passou de 16.000 caracteres. Confira a condição de parada do laço.",
                var other => $"A execução parou ({other.GetType().Name}). Confira os valores e tente novamente."
            };
            return Error(reason, output: buffer.ToString());
        }
    }

    sealed class OutputLimitException : Exception { }
    sealed class Output : TextWriter
    {
        readonly StringBuilder text = new();
        public override Encoding Encoding => Encoding.UTF8;
        public override void Write(char c)
        {
            if (text.Length >= 16000) throw new OutputLimitException();
            text.Append(c);
        }
        public override string ToString() => text.ToString();
    }
}
