import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { extractAttachmentText } from "@/lib/analysis/extract";

const minimalPdf = `%PDF-1.1
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 144]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj
4 0 obj<</Length 44>>stream
BT /F1 18 Tf 20 100 Td (Hello Phishing Test) Tj ET
endstream
endobj
5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj
xref
0 6
0000000000 65535 f 
0000000010 00000 n 
0000000062 00000 n 
0000000117 00000 n 
0000000243 00000 n 
0000000337 00000 n 
trailer<</Root 1 0 R/Size 6>>
startxref
407
%%EOF`;

describe("extractAttachmentText", () => {
  it("extracts xlsx content", async () => {
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet([
      ["Team", "Amount"],
      ["Operations", "320000"]
    ]);
    XLSX.utils.book_append_sheet(workbook, worksheet, "Budget");
    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

    const result = await extractAttachmentText(
      "budget.xlsx",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      buffer,
      null
    );

    expect(result.extractionStatus).toBe("SUCCEEDED");
    expect(result.extractedText).toContain("Operations");
  });

  it("extracts pdf content", async () => {
    const result = await extractAttachmentText("sample.pdf", "application/pdf", Buffer.from(minimalPdf), null);

    expect(result.extractionStatus).toBe("SUCCEEDED");
    expect(result.extractedText?.toLowerCase()).toContain("hello");
  });
});
