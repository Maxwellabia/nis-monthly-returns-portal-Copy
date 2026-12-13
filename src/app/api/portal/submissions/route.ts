
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const NIS_ROLES = ["officer", "reviewer", "approver", "admin"];

type SubmissionBody = {
  reportingYear: number;
  reportingMonth: number;
  b1?: Array<{
    full_name: string;
    sex?: string | null;
    date_of_birth?: string | null;
    nationality?: string | null;
    passport_number?: string | null;
    first_arrival_date?: string | null;
    cerpac_number?: string | null;
    quota_position?: string | null;
    permit_category?: string | null;
    immigration_status?: string | null;
    permit_date_issued?: string | null;
    permit_expiry_date?: string | null;
    location_or_travel?: string | null;
  }>;
  b2?: Array<{
    approved_quota_position: string;
    reference_number?: string | null;
    reference_date?: string | null;
    number_granted?: number;
    duration_years?: number | null;
    number_utilised?: number;
    date_to_expire?: string | null;
    expatriate_occupant_name?: string | null;
    expatriate_occupant_qualification?: string | null;
    understudies?: Array<{
      understudy_name: string;
      qualification?: string | null;
    }>;
  }>;
  b3?: {
    senior_managerial_count?: number;
    middle_managerial_count?: number;
    junior_level_count?: number;
    return_maker_name?: string | null;
    return_maker_position?: string | null;
    return_date?: string | null;
  };
  b4?: Array<{
    nationality: string;
    male_count?: number;
    female_count?: number;
    non_aliens_count?: number | null;
  }>;
};

function validCount(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) >= 0;
}

export async function GET() {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { message: "Authentication required" },
        { status: 401 }
      );
    }

    if (!NIS_ROLES.includes(String(user.app_metadata?.nis_role ?? "").toLowerCase())) {
      return NextResponse.json(
        { message: "NIS staff access required" },
        { status: 403 }
      );
    }

    const { data, error } = await supabase
      .from("monthly_returns")
      .select(`
        id,
        reporting_year,
        reporting_month,
        status,
        submitted_at,
        reviewed_at,
        review_comment,
        company:company_profiles!monthly_returns_company_id_fkey (
          legal_name
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Submissions query error:", error);
      return NextResponse.json(
        { message: "Unable to retrieve submissions" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      submissions: data ?? [],
    });
  } catch (error) {
    console.error("Submissions API error:", error);
    return NextResponse.json(
      { message: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { message: "Authentication required" },
        { status: 401 }
      );
    }

    if (NIS_ROLES.includes(String(user.app_metadata?.nis_role ?? "").toLowerCase())) {
      return NextResponse.json(
        { message: "Use a company account to submit returns" },
        { status: 403 }
      );
    }

    const body = (await request.json()) as SubmissionBody;

    const { reportingYear, reportingMonth } = body;

    if (
      !Number.isInteger(reportingYear) ||
      reportingYear < 2000 ||
      reportingYear > 2100 ||
      !Number.isInteger(reportingMonth) ||
      reportingMonth < 1 ||
      reportingMonth > 12
    ) {
      return NextResponse.json(
        { message: "A valid reporting year and month are required" },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(body.b1) ||
      !Array.isArray(body.b2) ||
      !body.b3 ||
      !Array.isArray(body.b4)
    ) {
      return NextResponse.json(
        { message: "The B1, B2, B3 and B4 return sections are required" },
        { status: 400 }
      );
    }

    if (body.b1.some((row) => !row.full_name?.trim())) {
      return NextResponse.json(
        { message: "Every B1 record must have a full name" },
        { status: 400 }
      );
    }

    if (body.b2.some((row) => !row.approved_quota_position?.trim())) {
      return NextResponse.json(
        { message: "Every B2 record must have an approved quota position" },
        { status: 400 }
      );
    }

    if (body.b4.some((row) => !row.nationality?.trim())) {
      return NextResponse.json(
        { message: "Every B4 record must have a nationality" },
        { status: 400 }
      );
    }

    const b3Counts = [
      body.b3.senior_managerial_count ?? 0,
      body.b3.middle_managerial_count ?? 0,
      body.b3.junior_level_count ?? 0,
    ];

    if (!b3Counts.every(validCount)) {
      return NextResponse.json(
        { message: "B3 employee counts must be zero or positive whole numbers" },
        { status: 400 }
      );
    }

    if (
      body.b1.length > 5000 ||
      body.b2.length > 1000 ||
      body.b4.length > 300
    ) {
      return NextResponse.json(
        { message: "The submission exceeds the permitted record limits" },
        { status: 400 }
      );
    }

    const { data: membership, error: membershipError } = await supabase
      .from("company_memberships")
      .select(`
        company_id,
        company:company_profiles!company_memberships_company_id_fkey (
          account_status
        )
      `)
      .eq("user_id", user.id)
      .eq("is_active", true)
      .in("member_role", ["owner", "administrator", "submitter"])
      .limit(1)
      .maybeSingle();

    if (membershipError || !membership) {
      return NextResponse.json(
        { message: "No authorised company membership was found" },
        { status: 403 }
      );
    }

    const company = Array.isArray(membership.company)
      ? membership.company[0]
      : membership.company;

    if (company?.account_status !== "active") {
      return NextResponse.json(
        { message: "Your company account is not active" },
        { status: 403 }
      );
    }

    const { data: existingReturn, error: existingError } = await supabase
      .from("monthly_returns")
      .select("id, status")
      .eq("company_id", membership.company_id)
      .eq("reporting_year", reportingYear)
      .eq("reporting_month", reportingMonth)
      .maybeSingle();

    if (existingError) {
      return NextResponse.json(
        { message: "Unable to check the reporting period" },
        { status: 500 }
      );
    }

    if (existingReturn) {
      return NextResponse.json(
        { message: "A return already exists for this reporting period" },
        { status: 409 }
      );
    }

    const { data: monthlyReturn, error: returnError } = await supabase
      .from("monthly_returns")
      .insert({
        company_id: membership.company_id,
        reporting_year: reportingYear,
        reporting_month: reportingMonth,
        status: "draft",
        created_by: user.id,
      })
      .select("id")
      .single();

    if (returnError || !monthlyReturn) {
      console.error("Monthly return creation error:", returnError);
      return NextResponse.json(
        { message: "Unable to create the monthly return" },
        { status: 500 }
      );
    }

    const returnId = monthlyReturn.id;

    const fail = async (message: string, error: unknown) => {
      console.error(message, error);
      return NextResponse.json(
        {
          message,
          returnId,
          status: "draft",
          note: "The draft was retained. Do not create another return for this period.",
        },
        { status: 500 }
      );
    };

    if (body.b1.length) {
      const { error } = await supabase
        .from("expatriate_records")
        .insert(
          body.b1.map((row, index) => ({
            monthly_return_id: returnId,
            serial_number: index + 1,
            full_name: row.full_name.trim(),
            sex: row.sex || null,
            date_of_birth: row.date_of_birth || null,
            nationality: row.nationality || null,
            passport_number: row.passport_number || null,
            first_arrival_date: row.first_arrival_date || null,
            cerpac_number: row.cerpac_number || null,
            quota_position: row.quota_position || null,
            permit_category: row.permit_category || null,
            immigration_status: row.immigration_status || null,
            permit_date_issued: row.permit_date_issued || null,
            permit_expiry_date: row.permit_expiry_date || null,
            location_or_travel: row.location_or_travel || null,
          }))
        );

      if (error) return fail("Unable to save B1 expatriate records", error);
    }

    for (let index = 0; index < body.b2.length; index++) {
      const row = body.b2[index];

      const { data: quota, error } = await supabase
        .from("quota_utilization_records")
        .insert({
          monthly_return_id: returnId,
          serial_number: index + 1,
          approved_quota_position: row.approved_quota_position.trim(),
          reference_number: row.reference_number || null,
          reference_date: row.reference_date || null,
          number_granted: row.number_granted ?? 0,
          duration_years: row.duration_years ?? null,
          number_utilised: row.number_utilised ?? 0,
          date_to_expire: row.date_to_expire || null,
          expatriate_occupant_name: row.expatriate_occupant_name || null,
          expatriate_occupant_qualification:
            row.expatriate_occupant_qualification || null,
        })
        .select("id")
        .single();

      if (error || !quota) {
        return fail("Unable to save B2 quota records", error);
      }

      if (row.understudies?.length) {
        if (row.understudies.some((item) => !item.understudy_name?.trim())) {
          return fail("Every understudy must have a name", "Invalid B2 data");
        }

        const { error: understudyError } = await supabase
          .from("quota_understudies")
          .insert(
            row.understudies.map((item) => ({
              quota_record_id: quota.id,
              understudy_name: item.understudy_name.trim(),
              qualification: item.qualification || null,
            }))
          );

        if (understudyError) {
          return fail("Unable to save quota understudies", understudyError);
        }
      }
    }

    const { error: b3Error } = await supabase
      .from("nigerian_employee_summaries")
      .insert({
        monthly_return_id: returnId,
        senior_managerial_count: body.b3.senior_managerial_count ?? 0,
        middle_managerial_count: body.b3.middle_managerial_count ?? 0,
        junior_level_count: body.b3.junior_level_count ?? 0,
        return_maker_name: body.b3.return_maker_name || null,
        return_maker_position: body.b3.return_maker_position || null,
        return_date: body.b3.return_date || null,
      });

    if (b3Error) return fail("Unable to save B3 summary", b3Error);

    if (body.b4.length) {
      const { error } = await supabase
        .from("b4_nationality_summaries")
        .insert(
          body.b4.map((row) => ({
            monthly_return_id: returnId,
            nationality: row.nationality.trim(),
            male_count: row.male_count ?? 0,
            female_count: row.female_count ?? 0,
            non_aliens_count: row.non_aliens_count ?? null,
          }))
        );

      if (error) return fail("Unable to save B4 nationality summaries", error);
    }

    const { data: submittedReturn, error: submitError } = await supabase
      .from("monthly_returns")
      .update({
        status: "submitted",
        submitted_at: new Date().toISOString(),
      })
      .eq("id", returnId)
      .select("id, status, submitted_at")
      .single();

    if (submitError || !submittedReturn) {
      return fail("Records saved, but the return could not be submitted", submitError);
    }

    return NextResponse.json({
      success: true,
      message: "Monthly return submitted successfully",
      submission: submittedReturn,
    });
  } catch (error) {
    console.error("Submission API error:", error);
    return NextResponse.json(
      { message: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
