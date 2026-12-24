import { jsPDF } from 'jspdf';
import type { UserCvDraft } from '../types/caricv';

function sanitizeFilename(raw: string): string {
  const base = (raw || 'CV')
    .trim()
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 60);
  return base || 'CV-CariKerjaan';
}

function safeText(val: string | undefined | null): string {
  return String(val || '').replace(/\r\n/g, '\n').trim();
}

function joinPeriod(start?: string, end?: string, current?: boolean): string {
  const s = safeText(start);
  const e = current ? 'Sekarang' : safeText(end);
  if (s && e) return `${s} – ${e}`;
  return s || e;
}

/**
 * Generates a selectable, ATS-friendly A4 PDF strictly inside the user's browser.
 * Never uploads files to Firebase Storage or external servers.
 */
export function exportCvToPdf(cv: UserCvDraft): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = cv.template === 'minimal_clean' ? 18 : 15;
  const contentWidth = pageWidth - marginX * 2;
  let y = 16;

  const isModern = cv.template === 'modern_navy';
  const isMinimal = cv.template === 'minimal_clean';
  const primaryRgb: [number, number, number] = isModern ? [8, 43, 101] : isMinimal ? [24, 35, 56] : [17, 24, 39];
  const accentRgb: [number, number, number] = isModern ? [255, 138, 0] : [8, 43, 101];
  const mutedRgb: [number, number, number] = [90, 101, 118];
  const bodyRgb: [number, number, number] = [30, 41, 59];

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 14) {
      doc.addPage();
      y = 16;
    }
  };

  const drawWrapped = (
    text: string,
    x: number,
    width: number,
    fontSize: number,
    lineHeight: number,
    style: 'normal' | 'bold' | 'italic' = 'normal',
    color: [number, number, number] = bodyRgb
  ) => {
    const clean = safeText(text);
    if (!clean) return;
    doc.setFont('helvetica', style);
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);

    const paragraphs = clean.split('\n');
    for (const para of paragraphs) {
      const trimmed = para.trim();
      if (!trimmed) {
        y += lineHeight * 0.45;
        continue;
      }
      const lines = doc.splitTextToSize(trimmed, width) as string[];
      for (const line of lines) {
        ensureSpace(lineHeight + 1);
        doc.text(line, x, y);
        y += lineHeight;
      }
    }
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(12);
    y += 3.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
    doc.text(title.toUpperCase(), marginX, y);
    y += 1.6;
    if (isModern) {
      doc.setDrawColor(accentRgb[0], accentRgb[1], accentRgb[2]);
      doc.setLineWidth(0.7);
      doc.line(marginX, y, marginX + 26, y);
      doc.setDrawColor(220, 226, 235);
      doc.setLineWidth(0.25);
      doc.line(marginX + 26, y, pageWidth - marginX, y);
    } else if (isMinimal) {
      doc.setDrawColor(210, 218, 228);
      doc.setLineWidth(0.3);
      doc.line(marginX, y, pageWidth - marginX, y);
    } else {
      doc.setDrawColor(35, 45, 60);
      doc.setLineWidth(0.45);
      doc.line(marginX, y, pageWidth - marginX, y);
    }
    y += 4.6;
  };

  // Header
  const fullName = safeText(cv.personal.fullName) || 'Nama Lengkap';
  const headline = safeText(cv.personal.headline) || safeText(cv.targetPosition);
  const contactParts = [
    safeText(cv.personal.location),
    safeText(cv.personal.phone),
    safeText(cv.personal.email),
    safeText(cv.personal.linkedin),
    safeText(cv.personal.portfolio),
  ].filter(Boolean);

  if (isModern) {
    const headerH = contactParts.length > 0 ? 31 : 25;
    doc.setFillColor(8, 43, 101);
    doc.rect(0, 0, pageWidth, headerH, 'F');
    doc.setFillColor(255, 138, 0);
    doc.rect(0, headerH - 1.6, pageWidth, 1.6, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(255, 255, 255);
    doc.text(fullName, marginX, 12.5);

    if (headline) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(255, 204, 135);
      doc.text(headline, marginX, 18.5);
    }

    if (contactParts.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(226, 232, 240);
      const contactLines = doc.splitTextToSize(contactParts.join('  |  '), contentWidth) as string[];
      doc.text(contactLines.slice(0, 2), marginX, headline ? 24.5 : 20);
    }
    y = headerH + 8;
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
    if (isMinimal) {
      doc.text(fullName, marginX, y);
    } else {
      doc.text(fullName, pageWidth / 2, y, { align: 'center' });
    }
    y += 5.5;

    if (headline) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(mutedRgb[0], mutedRgb[1], mutedRgb[2]);
      if (isMinimal) {
        doc.text(headline, marginX, y);
      } else {
        doc.text(headline, pageWidth / 2, y, { align: 'center' });
      }
      y += 4.8;
    }

    if (contactParts.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(mutedRgb[0], mutedRgb[1], mutedRgb[2]);
      const lines = doc.splitTextToSize(contactParts.join('  •  '), contentWidth) as string[];
      for (const line of lines) {
        if (isMinimal) {
          doc.text(line, marginX, y);
        } else {
          doc.text(line, pageWidth / 2, y, { align: 'center' });
        }
        y += 4;
      }
    }
    y += 1.5;
  }

  // Ringkasan Profil
  if (safeText(cv.summary)) {
    drawSectionHeading('Ringkasan Profil');
    drawWrapped(cv.summary, marginX, contentWidth, 9.5, 4.4, 'normal', bodyRgb);
  }

  // Pengalaman Kerja
  const validExp = cv.experiences.filter((e) => safeText(e.role) || safeText(e.company));
  if (validExp.length > 0) {
    drawSectionHeading('Pengalaman Kerja');
    for (const exp of validExp) {
      ensureSpace(14);
      const period = joinPeriod(exp.startDate, exp.endDate, exp.current);
      const roleTitle = safeText(exp.role) || 'Posisi';
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
      doc.text(roleTitle, marginX, y);

      if (period) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.8);
        doc.setTextColor(mutedRgb[0], mutedRgb[1], mutedRgb[2]);
        doc.text(period, pageWidth - marginX, y, { align: 'right' });
      }
      y += 4.2;

      const companyLine = [safeText(exp.company), safeText(exp.location)].filter(Boolean).join(' · ');
      if (companyLine) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(9.2);
        doc.setTextColor(mutedRgb[0], mutedRgb[1], mutedRgb[2]);
        doc.text(companyLine, marginX, y);
        y += 4.3;
      }

      if (safeText(exp.description)) {
        drawWrapped(exp.description, marginX + 1.5, contentWidth - 1.5, 9.2, 4.2, 'normal', bodyRgb);
      }
      y += 2.2;
    }
  }

  // Pendidikan
  const validEdu = cv.educations.filter((e) => safeText(e.institution) || safeText(e.degree));
  if (validEdu.length > 0) {
    drawSectionHeading('Pendidikan');
    for (const edu of validEdu) {
      ensureSpace(12);
      const period = joinPeriod(edu.startDate, edu.endDate);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
      doc.text(safeText(edu.institution) || 'Institusi Pendidikan', marginX, y);

      if (period) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.8);
        doc.setTextColor(mutedRgb[0], mutedRgb[1], mutedRgb[2]);
        doc.text(period, pageWidth - marginX, y, { align: 'right' });
      }
      y += 4.2;

      const degreeLine = [
        [safeText(edu.degree), safeText(edu.fieldOfStudy)].filter(Boolean).join(' — '),
        safeText(edu.gpa) ? `IPK/Nilai: ${safeText(edu.gpa)}` : '',
      ]
        .filter(Boolean)
        .join('  |  ');
      if (degreeLine) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(9.2);
        doc.setTextColor(mutedRgb[0], mutedRgb[1], mutedRgb[2]);
        doc.text(degreeLine, marginX, y);
        y += 4.2;
      }

      if (safeText(edu.description)) {
        drawWrapped(edu.description, marginX + 1.5, contentWidth - 1.5, 9.2, 4.2, 'normal', bodyRgb);
      }
      y += 2;
    }
  }

  // Keahlian
  if (cv.skills.length > 0 || safeText(cv.skillsSummary)) {
    drawSectionHeading('Keahlian');
    if (cv.skills.length > 0) {
      drawWrapped(cv.skills.join('  •  '), marginX, contentWidth, 9.3, 4.4, 'bold', bodyRgb);
      y += 1.2;
    }
    if (safeText(cv.skillsSummary)) {
      drawWrapped(cv.skillsSummary, marginX, contentWidth, 9.2, 4.2, 'normal', mutedRgb);
    }
  }

  // Pencapaian
  const validAch = cv.achievements.filter((a) => safeText(a.title) || safeText(a.description));
  if (validAch.length > 0) {
    drawSectionHeading('Pencapaian Profesional');
    for (const ach of validAch) {
      ensureSpace(10);
      const heading = [safeText(ach.title), safeText(ach.issuer)].filter(Boolean).join(' — ');
      if (heading) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
        doc.text(heading, marginX, y);
        if (safeText(ach.year)) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8.8);
          doc.setTextColor(mutedRgb[0], mutedRgb[1], mutedRgb[2]);
          doc.text(safeText(ach.year), pageWidth - marginX, y, { align: 'right' });
        }
        y += 4;
      }
      if (safeText(ach.description)) {
        drawWrapped(ach.description, marginX + 1.5, contentWidth - 1.5, 9.1, 4.1, 'normal', bodyRgb);
      }
      y += 1.5;
    }
  }

  // Sertifikasi & Bahasa
  if (cv.certifications.length > 0) {
    drawSectionHeading('Sertifikasi & Pelatihan');
    drawWrapped(cv.certifications.map((c) => `- ${c}`).join('\n'), marginX, contentWidth, 9.2, 4.3, 'normal', bodyRgb);
  }

  if (cv.languages.length > 0) {
    drawSectionHeading('Bahasa');
    drawWrapped(cv.languages.join('  •  '), marginX, contentWidth, 9.2, 4.3, 'normal', bodyRgb);
  }

  const filename = `${sanitizeFilename(cv.personal.fullName || cv.title)}-CV.pdf`;
  doc.save(filename);
}

export function exportCoverLetterToPdf(cv: UserCvDraft): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 20;
  const contentWidth = pageWidth - marginX * 2;
  let y = 22;

  const sender = safeText(cv.personal.fullName) || 'Nama Lengkap';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(8, 43, 101);
  doc.text(sender, marginX, y);
  y += 5;

  const contact = [safeText(cv.personal.location), safeText(cv.personal.phone), safeText(cv.personal.email)]
    .filter(Boolean)
    .join('  |  ');
  if (contact) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(90, 101, 118);
    doc.text(contact, marginX, y);
    y += 4;
  }

  doc.setDrawColor(255, 138, 0);
  doc.setLineWidth(0.7);
  doc.line(marginX, y + 1, pageWidth - marginX, y + 1);
  y += 10;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(17, 24, 39);
  doc.text('SURAT LAMARAN KERJA', marginX, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  const paragraphs = safeText(cv.coverLetter).split('\n');
  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      y += 3.5;
      continue;
    }
    const lines = doc.splitTextToSize(trimmed, contentWidth) as string[];
    for (const line of lines) {
      if (y > pageHeight - 18) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, marginX, y);
      y += 5;
    }
  }

  doc.save(`${sanitizeFilename(cv.personal.fullName || cv.title)}-Surat-Lamaran.pdf`);
}
