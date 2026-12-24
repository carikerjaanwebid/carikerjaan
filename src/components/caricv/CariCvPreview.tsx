import type { UserCvDraft } from '../../types/caricv';

function formatPeriod(start?: string, end?: string, current?: boolean): string {
  const s = (start || '').trim();
  const e = current ? 'Sekarang' : (end || '').trim();
  if (s && e) return `${s} – ${e}`;
  return s || e;
}

export function CariCvPreview({ cv }: { cv: UserCvDraft }) {
  const isModern = cv.template === 'modern_navy';
  const isMinimal = cv.template === 'minimal_clean';

  const contactItems = [
    cv.personal.location,
    cv.personal.phone,
    cv.personal.email,
    cv.personal.linkedin,
    cv.personal.portfolio,
  ]
    .map((v) => v.trim())
    .filter(Boolean);

  const validExperiences = cv.experiences.filter((e) => e.role.trim() || e.company.trim());
  const validEducations = cv.educations.filter((e) => e.institution.trim() || e.degree.trim());
  const validAchievements = cv.achievements.filter((a) => a.title.trim() || a.description.trim());

  const SectionHeading = ({ title }: { title: string }) => (
    <div className="mb-2 mt-4 first:mt-0">
      <h3
        className={`text-[11px] font-bold uppercase tracking-wider ${
          isModern ? 'text-[#082B65]' : isMinimal ? 'text-[#182338]' : 'text-[#111827]'
        }`}
      >
        {title}
      </h3>
      {isModern ? (
        <div className="flex mt-1">
          <div className="w-10 h-[2px] bg-[#FF8A00]" />
          <div className="flex-1 h-[1px] bg-slate-200 self-end" />
        </div>
      ) : (
        <div
          className={`mt-1 h-[1px] ${isMinimal ? 'bg-slate-200' : 'bg-slate-700'}`}
        />
      )}
    </div>
  );

  return (
    <div className="bg-white text-slate-800 border border-[#E5EAF1] dark:border-slate-700 rounded-xl shadow-sm overflow-hidden">
      <div className={isModern ? '' : 'px-6 pt-6'}>
        {isModern ? (
          <div className="bg-[#082B65] text-white px-6 py-5 border-b-[3px] border-[#FF8A00]">
            <h2 className="text-xl font-extrabold leading-tight">
              {cv.personal.fullName.trim() || 'Nama Lengkap'}
            </h2>
            {(cv.personal.headline.trim() || cv.targetPosition.trim()) && (
              <p className="text-xs font-medium text-[#FFCC87] mt-1">
                {cv.personal.headline.trim() || cv.targetPosition.trim()}
              </p>
            )}
            {contactItems.length > 0 && (
              <p className="text-[11px] text-slate-200 mt-2 leading-relaxed break-words">
                {contactItems.join('  |  ')}
              </p>
            )}
          </div>
        ) : (
          <div className={isMinimal ? 'text-left' : 'text-center'}>
            <h2 className="text-xl font-extrabold text-slate-900 leading-tight">
              {cv.personal.fullName.trim() || 'Nama Lengkap'}
            </h2>
            {(cv.personal.headline.trim() || cv.targetPosition.trim()) && (
              <p className="text-xs font-semibold text-slate-600 mt-1">
                {cv.personal.headline.trim() || cv.targetPosition.trim()}
              </p>
            )}
            {contactItems.length > 0 && (
              <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed break-words">
                {contactItems.join('  •  ')}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="px-6 py-5 text-[11.5px] leading-relaxed">
        {cv.summary.trim() && (
          <div>
            <SectionHeading title="Ringkasan Profil" />
            <p className="text-slate-700 whitespace-pre-line">{cv.summary.trim()}</p>
          </div>
        )}

        {validExperiences.length > 0 && (
          <div>
            <SectionHeading title="Pengalaman Kerja" />
            <div className="space-y-3">
              {validExperiences.map((exp) => (
                <div key={exp.id}>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-bold text-slate-900">{exp.role.trim() || 'Posisi'}</p>
                    <span className="text-[10.5px] text-slate-500 shrink-0 tabular-nums">
                      {formatPeriod(exp.startDate, exp.endDate, exp.current)}
                    </span>
                  </div>
                  {(exp.company.trim() || exp.location.trim()) && (
                    <p className="text-[11px] italic text-slate-600">
                      {[exp.company.trim(), exp.location.trim()].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {exp.description.trim() && (
                    <p className="text-slate-700 mt-1 whitespace-pre-line">
                      {exp.description.trim()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {validEducations.length > 0 && (
          <div>
            <SectionHeading title="Pendidikan" />
            <div className="space-y-2.5">
              {validEducations.map((edu) => (
                <div key={edu.id}>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-bold text-slate-900">
                      {edu.institution.trim() || 'Institusi Pendidikan'}
                    </p>
                    <span className="text-[10.5px] text-slate-500 shrink-0 tabular-nums">
                      {formatPeriod(edu.startDate, edu.endDate)}
                    </span>
                  </div>
                  <p className="text-[11px] italic text-slate-600">
                    {[
                      [edu.degree.trim(), edu.fieldOfStudy.trim()].filter(Boolean).join(' — '),
                      edu.gpa.trim() ? `IPK/Nilai: ${edu.gpa.trim()}` : '',
                    ]
                      .filter(Boolean)
                      .join(' | ')}
                  </p>
                  {edu.description.trim() && (
                    <p className="text-slate-700 mt-1 whitespace-pre-line">
                      {edu.description.trim()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {(cv.skills.length > 0 || cv.skillsSummary.trim()) && (
          <div>
            <SectionHeading title="Keahlian" />
            {cv.skills.length > 0 && (
              <p className="font-semibold text-slate-800">{cv.skills.join('  •  ')}</p>
            )}
            {cv.skillsSummary.trim() && (
              <p className="text-slate-600 mt-1 whitespace-pre-line">{cv.skillsSummary.trim()}</p>
            )}
          </div>
        )}

        {validAchievements.length > 0 && (
          <div>
            <SectionHeading title="Pencapaian Profesional" />
            <div className="space-y-2">
              {validAchievements.map((ach) => (
                <div key={ach.id}>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-bold text-slate-900">
                      {[ach.title.trim(), ach.issuer.trim()].filter(Boolean).join(' — ')}
                    </p>
                    {ach.year.trim() && (
                      <span className="text-[10.5px] text-slate-500 shrink-0 tabular-nums">
                        {ach.year.trim()}
                      </span>
                    )}
                  </div>
                  {ach.description.trim() && (
                    <p className="text-slate-700 mt-0.5 whitespace-pre-line">
                      {ach.description.trim()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {cv.certifications.length > 0 && (
          <div>
            <SectionHeading title="Sertifikasi & Pelatihan" />
            <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
              {cv.certifications.map((cert, i) => (
                <li key={`${cert}-${i}`}>{cert}</li>
              ))}
            </ul>
          </div>
        )}

        {cv.languages.length > 0 && (
          <div>
            <SectionHeading title="Bahasa" />
            <p className="text-slate-700">{cv.languages.join('  •  ')}</p>
          </div>
        )}

        {!cv.summary.trim() &&
          validExperiences.length === 0 &&
          validEducations.length === 0 &&
          cv.skills.length === 0 && (
            <p className="text-center text-slate-400 py-8 text-xs">
              Mulai isi data CV atau gunakan tombol AI untuk melihat pratinjau langsung di sini.
            </p>
          )}
      </div>
    </div>
  );
}
