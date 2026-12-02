
export function DescriptionSection({detailedDescription, skillsDeveloped}: {detailedDescription?: string, skillsDeveloped?: string[]}) {

    return (
      <>
        <div className="flex flex-col gap-4 bg-white p-6 rounded-xl shadow-sm padding-6">
          <h1 className="text-xl font-bold text-slate-800">
            What you will learn
          </h1>
          {detailedDescription && (
            <div className="text-base leading-relaxed text-slate-500">
              {detailedDescription}
            </div>
          )}
          {skillsDeveloped && skillsDeveloped.length > 0 && (
            <div className="flex flex-col gap-2">
              <ul className="columns-1 md:columns-2 gap-4">
                <span></span>
                {skillsDeveloped.map((skill, index) => (
                  <li className="flex items-center space-x-3" key={index}>
                    <svg
                      className="flex-shrink-0 w-5 h-5 text-green-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path width="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    <span className="text-base font-medium text-slate-700">
                      {skill}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </>
    );
}