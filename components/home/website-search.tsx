// UI only for now: the form does not search anything yet
export default function WebsiteSearch() {
  return (
    <div className="border-b border-gray-300 bg-white">
      <div className="wrapper flex flex-wrap items-center gap-3 py-3">
        {/* search box: input on the right, "search in" dropdown on the left */}
        <form
          role="search"
          action="#"
          className="flex h-10 min-w-0 flex-1 basis-72 items-stretch overflow-hidden rounded-lg border border-solid border-[#D1DBE1] bg-white focus-within:border-secondary-teal"
        >
          <input
            type="search"
            name="q"
            aria-label="ابحث هنا"
            placeholder="ابحث هنا"
            className="min-w-0 flex-1 bg-transparent px-4 text-sm text-text-black placeholder:text-[#9aa7b0] focus:outline-none"
          />

          <div className="relative flex items-center">
            {/* the vertical line: first child, so it sits on the right of the text */}
            <span
              aria-hidden="true"
              className="w-px self-stretch bg-[#D1DBE1]"
            />

            <select
              name="type"
              aria-label="نوع البحث"
              defaultValue="freelancers"
              className="h-full cursor-pointer appearance-none bg-transparent pl-9 pr-3 text-sm font-bold text-supporting-blue focus:outline-none"
            >
              <option value="freelancers">المشتغلين</option>
              <option value="ads">الاعلانات</option>
              <option value="requests">الطلبات</option>
            </select>

            {/* solid triangle like the design */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3 h-0 w-0 border-x-[6px] border-t-[7px] border-x-transparent border-t-supporting-blue"
            />
          </div>
        </form>

        {/* "or" + request-a-quote button */}
        <div className="flex items-center gap-3 max-md:w-full">
          <span className="text-sm text-text-gray">أو</span>
          <button
            type="button"
            className="h-10 w-44 cursor-pointer whitespace-nowrap rounded-lg bg-secondary-teal text-sm text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-teal max-md:flex-1"
          >
            اطلب عرض سعر
          </button>
        </div>
      </div>
    </div>
  );
}
