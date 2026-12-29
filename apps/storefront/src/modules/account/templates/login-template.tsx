"use client"

import Image from "next/image"
import { usePathname, useSearchParams } from "next/navigation"

import { getSafeReturnPath, RETURN_PATH_FIELD } from "@lib/util/return-path"
import Register from "@modules/account/components/register"
import Login from "@modules/account/components/login"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HOME_IMAGERY } from "@modules/home/imagery"

export enum LOGIN_VIEW {
  SIGN_IN = "sign-in",
  REGISTER = "register",
}

const LoginTemplate = () => {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  // In the address, so "Join us" links can open the form for new customers.
  const currentView =
    searchParams.get("view") === LOGIN_VIEW.REGISTER
      ? LOGIN_VIEW.REGISTER
      : LOGIN_VIEW.SIGN_IN
  const returnPath = getSafeReturnPath(searchParams.get(RETURN_PATH_FIELD))

  // The two forms differ in height, so start each one at its title.
  const showView = (view: LOGIN_VIEW) => {
    const params = new URLSearchParams({
      ...(view === LOGIN_VIEW.REGISTER && { view }),
      ...(returnPath && { [RETURN_PATH_FIELD]: returnPath }),
    })

    window.history.pushState(
      null,
      "",
      params.size ? `${pathname}?${params}` : pathname
    )
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="grid font-menu text-nigaar-ink small:min-h-[calc(100vh-120px)] small:grid-cols-2">
      <div className="relative hidden bg-nigaar-sand small:block">
        <Image
          src={HOME_IMAGERY.account.url}
          alt={HOME_IMAGERY.account.alt}
          fill
          sizes="50vw"
          className="object-cover object-top"
        />
      </div>
      <div className="flex items-center justify-center px-6 py-14 small:px-12 small:py-16">
        <div className="w-full max-w-[400px]">
          {currentView === LOGIN_VIEW.SIGN_IN ? (
            <Login setCurrentView={showView} returnPath={returnPath} />
          ) : (
            <Register setCurrentView={showView} returnPath={returnPath} />
          )}
          <p className="mt-6 text-[15px] leading-6 text-ui-fg-subtle">
            Need help?{" "}
            <LocalizedClientLink href="/contact" className="link-ink">
              Contact us
            </LocalizedClientLink>
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginTemplate
