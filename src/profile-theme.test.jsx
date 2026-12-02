import React from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import App from "./App";
import { STORAGE_KEYS } from "./utils/cloudState";
beforeEach(() => {
 window.history.replaceState({}, "", "/");
 localStorage.clear();
 localStorage.setItem(STORAGE_KEYS.pessoas, JSON.stringify([
  {id:1,nome:"Ana",saldo:1000,salario:0,tema:"vista_glass",saldoInicialIndependente:true},
  {id:2,nome:"Bruno",saldo:2000,salario:0,tema:"msn_bubblegum",saldoInicialIndependente:true}
 ]));
 window.scrollTo=vi.fn();
});
afterEach(() => {cleanup();localStorage.clear();});
it("switches the complete workspace, saves per person, and restores after remount", () => {
 const view=render(<App/>);
 const theme=()=>document.querySelector(".workspace").dataset.theme;
 const select=id=>fireEvent.change(screen.getByLabelText("Perfil da consulta"),{target:{value:id}});
 expect(theme()).toBe("household_warm");
 select("1"); expect(theme()).toBe("vista_glass");
 fireEvent.change(screen.getByLabelText("Tema do perfil"),{target:{value:"midnight_terminal"}});
 expect(theme()).toBe("midnight_terminal");
 select("2"); expect(theme()).toBe("msn_bubblegum");
 select("1"); expect(theme()).toBe("midnight_terminal");
 view.unmount();render(<App/>);
 expect(theme()).toBe("midnight_terminal");
 expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.pessoas))[1].tema).toBe("msn_bubblegum");
});
