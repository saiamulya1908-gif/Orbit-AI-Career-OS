import { jsPDF } from "jspdf";
import { OrbitWorkspaceState } from "@/types/orbit";

export function exportResumeToPdf(state: OrbitWorkspaceState) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 48;
  const contentWidth = pageWidth - margin * 2;
  let y = 56;

  const ensureSpace = (needed = 60) => {
    if (y + needed > 780) {
      doc.addPage();
      y = 56;
    }
  };

  // Header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(23, 23, 23);
  doc.text(state.profile.fullName, margin, y);
  y += 18;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(98, 97, 93);
  const headlineLines = doc.splitTextToSize(state.resume.headline, contentWidth);
  doc.text(headlineLines, margin, y);
  y += headlineLines.length * 13 + 4;

  doc.setFontSize(9);
  doc.text(
    `${state.profile.location}  |  ${state.profile.email}  |  ${state.profile.currentClassOrDegree}`,
    margin,
    y
  );
  y += 16;

  doc.setDrawColor(213, 211, 205);
  doc.setLineWidth(0.75);
  doc.line(margin, y, pageWidth - margin, y);
  y += 18;

  // Summary
  const drawSectionTitle = (title: string) => {
    ensureSpace(45);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(23, 23, 23);
    doc.text(title.toUpperCase(), margin, y);
    y += 14;
  };

  drawSectionTitle("Profile Summary");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(45, 45, 45);
  const summaryLines = doc.splitTextToSize(state.resume.summary, contentWidth);
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 13.5 + 14;

  // Education
  drawSectionTitle("Education");
  for (const edu of state.resume.education) {
    ensureSpace(48);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(23, 23, 23);
    doc.text(`${edu.institution} (${edu.period})`, margin, y);
    y += 13;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(98, 97, 93);
    const eduLines = doc.splitTextToSize(
      `${edu.qualification} — ${edu.highlights}`,
      contentWidth
    );
    doc.text(eduLines, margin, y);
    y += eduLines.length * 12.5 + 8;
  }
  y += 6;

  // Skills
  drawSectionTitle("Core Skills");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(45, 45, 45);
  const skillText = state.skills.map((s) => `${s.name} (${s.proficiency}%)`).join("  ·  ");
  const skillLines = doc.splitTextToSize(skillText, contentWidth);
  doc.text(skillLines, margin, y);
  y += skillLines.length * 13 + 12;

  // Portfolio Projects
  const featured = state.projects.filter((p) => p.featuredInPortfolio);
  if (featured.length > 0) {
    drawSectionTitle("Documented Projects");
    for (const proj of featured) {
      ensureSpace(64);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(23, 23, 23);
      doc.text(`${proj.title}  [${proj.techStack.join(", ")}]`, margin, y);
      y += 13;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(60, 60, 60);
      const projLines = doc.splitTextToSize(proj.description, contentWidth);
      doc.text(projLines, margin, y);
      y += projLines.length * 12.5 + 8;
    }
    y += 6;
  }

  // Experience / Initiatives
  if (state.resume.experience.length > 0) {
    drawSectionTitle("Experience & Initiatives");
    for (const exp of state.resume.experience) {
      ensureSpace(48);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(23, 23, 23);
      doc.text(`${exp.role} — ${exp.organization} (${exp.period})`, margin, y);
      y += 13;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(60, 60, 60);
      const expLines = doc.splitTextToSize(exp.impact, contentWidth);
      doc.text(expLines, margin, y);
      y += expLines.length * 12.5 + 8;
    }
    y += 6;
  }

  // Verified Achievements
  if (state.resume.achievements.length > 0) {
    drawSectionTitle("Verified Highlights");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(45, 45, 45);
    for (const ach of state.resume.achievements) {
      ensureSpace(24);
      const achLines = doc.splitTextToSize(`•  ${ach}`, contentWidth);
      doc.text(achLines, margin, y);
      y += achLines.length * 12.5 + 4;
    }
  }

  const safeSlug = state.profile.fullName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  doc.save(`${safeSlug || "orbit"}-resume.pdf`);
}
