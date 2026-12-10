using QRCoder;

namespace Sitora.Infrastructure.Integrations;

// QR-код проверки документа (QRCoder, MIT): PNG без System.Drawing, уровень коррекции M — читается и с мятой бумаги.
public static class QrCodes
{
    public static byte[] Png(string text)
    {
        using var generator = new QRCodeGenerator();
        using var data = generator.CreateQrCode(text, QRCodeGenerator.ECCLevel.M);
        return new PngByteQRCode(data).GetGraphic(8);
    }
}
