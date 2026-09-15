import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  exchangePhoneEmailToken,
  signInWithPhoneEmail,
} from "../config/services/authService";
import { useAuth } from "../context/AuthContext.jsx";

const clientId = import.meta.env.VITE_PHONE_EMAIL_CLIENT_ID;

const Login = () => {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const finishingRef = useRef(false);
  const isOwnerRef = useRef(isOwner);
  const finishLoginRef = useRef(null);

  const { setUser, user, setLoginInProgress } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  isOwnerRef.current = isOwner;

  useEffect(() => {
    if (user && !finishingRef.current && !loading) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, navigate, loading]);

  useEffect(() => {
    import("./Dashboard.jsx");
  }, []);

  const finishLogin = async ({ accessToken, userJsonUrl }) => {
    if ((!accessToken && !userJsonUrl) || finishingRef.current) return;
    finishingRef.current = true;

    try {
      setError("");
      setLoading(true);
      setLoginInProgress?.(true);

      const role = isOwnerRef.current ? "OWNER" : "STUDENT";
      const { customToken, user: appUser } = await exchangePhoneEmailToken({
        accessToken,
        userJsonUrl,
        role,
      });

      await signInWithPhoneEmail(customToken);
      setUser(appUser);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      finishingRef.current = false;
      setLoginInProgress?.(false);
      console.error(err);
      setError(
        err.response?.data?.message || err.message || "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  finishLoginRef.current = finishLogin;

  useEffect(() => {
    const accessToken =
      searchParams.get("access_token") || searchParams.get("phtoken");
    const userJsonUrl = searchParams.get("user_json_url");

    if (!accessToken && !userJsonUrl) return;

    // Clear query params after capturing them so finishLogin isn't interrupted
    navigate("/login", { replace: true });
    finishLogin({ accessToken, userJsonUrl });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once when tokens appear
  }, [searchParams]);

  useEffect(() => {
    window.phoneEmailListener = (userObj) => {
      if (!userObj?.user_json_url) return;
      finishLoginRef.current?.({ userJsonUrl: userObj.user_json_url });
    };

    if (loading) {
      return () => {
        window.phoneEmailListener = undefined;
      };
    }

    const container = document.getElementById("pe-signin-button");
    if (!container || container.querySelector("script[data-pe-sdk]")) {
      return () => {
        window.phoneEmailListener = undefined;
      };
    }

    const script = document.createElement("script");
    script.src = "https://www.phone.email/sign_in_button_v1.js";
    script.async = true;
    script.dataset.peSdk = "true";
    container.appendChild(script);

    return () => {
      window.phoneEmailListener = undefined;
    };
  }, [loading]);

  if (loading) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-slate-100 px-6">
        <div className="w-full max-w-[280px] space-y-3">
          <div className="flex flex-col items-center">
            <div className="h-14 w-14 animate-pulse rounded-full bg-gray-200/80" />
            <div className="mt-4 h-5 w-28 animate-pulse rounded-md bg-gray-200/80" />
            <div className="mt-2 h-3 w-40 animate-pulse rounded-md bg-gray-200/80" />
          </div>
          <div className="h-11 w-full animate-pulse rounded-xl bg-gray-200/80" />
          <div className="h-24 w-full animate-pulse rounded-2xl bg-gray-200/80" />
        </div>
        <p className="text-sm font-medium text-violet-600">Signing you in...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-gray-50 lg:bg-gradient-to-br lg:from-slate-100 lg:via-white lg:to-violet-50">
      <div className="flex min-h-dvh w-full max-w-[375px] flex-col overflow-visible bg-white sm:min-h-[812px] sm:rounded-xl sm:border sm:border-gray-200 lg:my-8 lg:min-h-[640px] lg:max-w-md lg:shadow-lg">
        <div className="h-12 shrink-0 flex items-center px-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-lg text-gray-700"
          >
            ←
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-5 pb-[env(safe-area-inset-bottom)]">
          <div className="pt-4 text-center">
            <h1 className="text-[18px] font-bold text-violet-600">
              Kota Home
            </h1>

            <h2 className="mt-5 text-[13px] font-bold text-gray-900">
              Welcome back! 👋
            </h2>

            <p className="mt-2 text-[10px] leading-[15px] text-gray-500">
              Verify your phone number
              <br />
              to continue
            </p>
          </div>

          <div className="mt-8 flex items-center justify-center gap-2">
            <div className="relative inline-block h-5 w-11">
              <input
                id="role-toggle"
                type="checkbox"
                checked={isOwner}
                onChange={(e) => setIsOwner(e.target.checked)}
                className="peer h-5 w-11 cursor-pointer appearance-none rounded-full bg-slate-200 transition-colors duration-300 checked:bg-violet-600"
              />
              <label
                htmlFor="role-toggle"
                className="absolute left-0 top-0 h-5 w-5 cursor-pointer rounded-full border border-slate-300 bg-white shadow-sm transition-transform duration-300 peer-checked:translate-x-6 peer-checked:border-violet-600"
              />
            </div>
            <label htmlFor="role-toggle" className="cursor-pointer text-xs text-gray-600">
              {isOwner ? "Owner" : "Student"}
            </label>
          </div>

          {error && (
            <p className="mt-4 text-center text-[9px] text-red-500">{error}</p>
          )}

          <div className="mt-6 flex w-full justify-center">
            <div
              id="pe-signin-button"
              className="pe_signin_button"
              data-client-id={clientId}
            />
          </div>

          <p className="mt-3 text-center text-[9px] text-gray-400">
            OTP is sent by Phone.Email. Firebase SMS is not used.
          </p>

          <p className="mt-auto pb-6 text-center text-[8px] leading-[13px] text-gray-400">
            By continuing, you agree to our
            <br />
            <span className="text-violet-600">Terms of Service</span> and{" "}
            <span className="text-violet-600">Privacy Policy</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
