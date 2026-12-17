; Capybarant installer (Inno Setup 6). Built by installer\build.ps1, which passes AppVersion and the staged files.
#ifndef AppVersion
  #define AppVersion "0.0.0"
#endif

[Setup]
AppId=Capybarant
AppName=Capybarant
AppVersion={#AppVersion}
AppVerName=Capybarant {#AppVersion}
AppPublisher=SONG Labs
AppPublisherURL=https://github.com/fullstackjefsong/capybarant
AppSupportURL=https://github.com/fullstackjefsong/capybarant/issues
VersionInfoVersion={#AppVersion}
VersionInfoProductName=Capybarant
VersionInfoCompany=SONG Labs
VersionInfoDescription=Capybarant Setup
; Per-user install, no admin prompt: %LOCALAPPDATA%\Programs\Capybarant (same folder as earlier versions).
PrivilegesRequired=lowest
DefaultDirName={autopf}\Capybarant
DisableProgramGroupPage=yes
DisableDirPage=auto
WizardStyle=modern
SetupIconFile=..\release\obj\capybarant.ico
UninstallDisplayIcon={app}\Capybarant.exe
OutputDir=..\release
OutputBaseFilename=Capybarant-Setup
Compression=lzma2/max
SolidCompression=yes
ArchitecturesInstallIn64BitMode=x64compatible

[Tasks]
Name: desktopicon; Description: "Create a desktop shortcut"; GroupDescription: "Shortcuts:"

[Files]
Source: "..\release\app\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[InstallDelete]
; Old game files from a previous version (asset names are content-hashed).
Type: filesandordirs; Name: "{app}\web"

[Registry]
; Remove the Apps & features entry written by the pre-1.0.4 custom installer.
Root: HKCU; Subkey: "Software\Microsoft\Windows\CurrentVersion\Uninstall\Capybarant"; ValueType: none; Flags: deletekey

[Icons]
Name: "{userprograms}\Capybarant"; Filename: "{app}\Capybarant.exe"; Comment: "Play Capybarant"
Name: "{userdesktop}\Capybarant"; Filename: "{app}\Capybarant.exe"; Comment: "Play Capybarant"; Tasks: desktopicon

[Run]
Filename: "{app}\Capybarant.exe"; Description: "Play Capybarant"; Flags: nowait postinstall skipifsilent

[UninstallDelete]
Type: filesandordirs; Name: "{app}\AppProfile"
Type: filesandordirs; Name: "{app}\web"
Type: dirifempty; Name: "{app}"

[Code]
function OpenEvent(Access: Cardinal; Inherit: Boolean; Name: String): THandle; external 'OpenEventW@kernel32.dll stdcall';
function SetEvent(Handle: THandle): Boolean; external 'SetEvent@kernel32.dll stdcall';
function CloseHandle(Handle: THandle): Boolean; external 'CloseHandle@kernel32.dll stdcall';

{ Signals a running Capybarant (any version) to quit so its files can be replaced or removed. }
procedure StopCapybarant;
var
  H: THandle;
  I: Integer;
begin
  H := OpenEvent($0002, False, 'Local\Capybarant-Quit');
  if H <> 0 then
  begin
    SetEvent(H);
    CloseHandle(H);
  end;
  I := 0;
  while CheckForMutexes('Local\Capybarant-Play') and (I < 50) do
  begin
    Sleep(100);
    I := I + 1;
  end;
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
begin
  StopCapybarant;
  Result := '';
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
begin
  if CurUninstallStep = usUninstall then StopCapybarant;
end;
