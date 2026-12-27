
import { isStudioOwner } from "@/lib/studio-owner";
import { NextRequest, NextResponse } from "next/server";
import { getStudioAdmin } from "@/lib/studio-auth";
import { getStudioAdminService } from "@/lib/studio-admin-service";
import { getAdminDatabasePool } from "@/lib/admin-database";

export async function GET(request: NextRequest) {
  try {
    const actor = await getStudioAdmin();

    if (!actor) {
      return NextResponse.json(
        { error: "You are not authorized to manage administrators." },
        { status: 401 }
      );
    }

    const search =
      request.nextUrl.searchParams.get("search")?.trim().toLowerCase() || "";

    const pool = await getAdminDatabasePool();

    const membershipResult = await pool.query(
      `SELECT user_id, created_at
       FROM public.studio_admins
       ORDER BY created_at ASC`
    );

    const adminService = getStudioAdminService();
    const members = membershipResult.rows;

    const users: Array<{
      id: string;
      email: string;
      name: string;
    }> = [];

    let offset = 0;
    let total = 0;

    do {
      const result = await adminService.listUsers({
        limit: 100,
        offset,
      });

      if (result.error) {
        throw new Error("Unable to retrieve administrator accounts.");
      }

      const pageUsers = result.data?.users ?? [];
      total = result.data?.total ?? pageUsers.length;

      for (const user of pageUsers) {
        if (members.some((member) => member.user_id === user.id)) {
          users.push({
            id: user.id,
            email: user.email ?? "",
            name: user.name ?? "",
          });
        }
      }

      offset += pageUsers.length;

      if (pageUsers.length === 0) {
        break;
      }
    } while (offset < total);

    const administrators = users
      .map((user) => {
        const membership = members.find(
          (member) => member.user_id === user.id
        );

        return {
          ...user,
          createdAt: membership?.created_at ?? null,
          isCurrentUser: user.id === actor.id,
          isOwner: isStudioOwner(user.id),
        };
      })
      .filter((user) => {
        if (!search) return true;

        return (
          user.email.toLowerCase().includes(search) ||
          user.name.toLowerCase().includes(search)
        );
      });

    return NextResponse.json({ administrators });
  } catch (error) {
    console.error("Administrator list error:", error);

    return NextResponse.json(
      { error: "Unable to load administrators." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const actor = await getStudioAdmin();

    if (!actor) {
      return NextResponse.json(
        { error: "You are not authorized to manage administrators." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    if (!name || name.length > 100) {
      return NextResponse.json(
        { error: "Enter a name (maximum 100 characters)." },
        { status: 400 }
      );
    }

    if (
      !email ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 }
      );
    }

    const adminService = getStudioAdminService();

    let newUserId: string | null = null;
    let accountName = name;
    let accountAlreadyExisted = false;

    // Find an existing authentication account by email.
    let offset = 0;
    let total = 0;

    do {
      const result = await adminService.listUsers({
        limit: 100,
        offset,
      });

      if (result.error) {
        throw new Error(
          "Unable to check existing administrator accounts."
        );
      }

      const users = result.data?.users ?? [];
      total = result.data?.total ?? users.length;

      const existingUser = users.find(
        (user) =>
          (user.email ?? "").trim().toLowerCase() === email
      );

      if (existingUser) {
        newUserId = existingUser.id;
        accountName = existingUser.name ?? name;
        accountAlreadyExisted = true;
        break;
      }

      offset += users.length;

      if (users.length === 0) {
        break;
      }
    } while (offset < total);

    // Create an account only when no existing account was found.
    if (!newUserId) {
      const { data, error } = await adminService.createUser({
        email,
        name,
      });

      if (error || !data?.user?.id) {
        return NextResponse.json(
          {
            error:
              error?.message ||
              "Unable to create this administrator account.",
          },
          { status: 400 }
        );
      }

      newUserId = data.user.id;
    }

    // Restore Studio membership or assign it for a new account.
    const pool = await getAdminDatabasePool();

    try {
      const membershipResult = await pool.query(
        `INSERT INTO public.studio_admins (user_id)
         VALUES ($1)
         ON CONFLICT DO NOTHING
         RETURNING user_id`,
        [newUserId]
      );

      if (membershipResult.rowCount === 0) {
        return NextResponse.json(
          {
            error:
              "This account already has Studio administrator access.",
          },
          { status: 409 }
        );
      }
    } catch (databaseError) {
      console.error(
        "Administrator membership insert failed:",
        databaseError
      );

      return NextResponse.json(
        {
          error:
            "The account was found or created, but Studio access could not be assigned. Please contact the owner before trying again.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: accountAlreadyExisted
          ? "Existing account successfully restored as a Studio administrator."
          : "New administrator account successfully created.",
        administrator: {
          id: newUserId,
          name: accountName,
          email,
        },
      },
      { status: accountAlreadyExisted ? 200 : 201 }
    );
  } catch (error) {
    console.error("Administrator creation error:", error);

    return NextResponse.json(
      { error: "Unable to create or restore the administrator." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const actor = await getStudioAdmin();

    if (!actor) {
      return NextResponse.json(
        { error: "You are not authorized to manage administrators." },
        { status: 401 }
      );
    }

    const userId = request.nextUrl.searchParams.get("userId")?.trim();

    if (!userId) {
      return NextResponse.json(
        { error: "Administrator user ID is required." },
        { status: 400 }
      );
    }

    if (userId === actor.id) {
      return NextResponse.json(
        { error: "You cannot revoke your own Studio access." },
        { status: 400 }
      );
    }

    if (isStudioOwner(userId)) {
      return NextResponse.json(
        { error: "The SéNak owner account cannot be removed." },
        { status: 403 }
      );
    }

    const pool = await getAdminDatabasePool();

    const result = await pool.query(
      `DELETE FROM public.studio_admins
       WHERE user_id = $1
       RETURNING user_id`,
      [userId]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: "This administrator was not found." },
        { status: 404 }
      );
    }

    let sessionsRevoked = false;

    try {
      const adminService = getStudioAdminService();

      const revokeResult = await adminService.revokeUserSessions({
        userId,
      });

      sessionsRevoked =
        !revokeResult.error &&
        revokeResult.data?.success === true;
    } catch (revokeError) {
      console.error(
        "Administrator session revocation failed:",
        revokeError
      );
    }

    return NextResponse.json({
      success: true,
      message: "Studio access has been revoked.",
      sessionsRevoked,
    });
  } catch (error) {
    console.error("Administrator revocation error:", error);

    return NextResponse.json(
      { error: "Unable to revoke administrator access." },
      { status: 500 }
    );
  }
}
