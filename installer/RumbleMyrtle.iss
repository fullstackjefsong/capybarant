; RumbleMyrtle installer (Inno Setup 6). Built by installer\build.ps1, which passes AppVersion and the staged files.
#ifndef AppVersion
  #define AppVersion "0.0.0"
#endif

[Setup]
AppId=RumbleMyrtle
AppName=Rumble at Myrtle Av Station
AppVersion={#AppVersion}
AppVerName=Rumble at Myrtle Av Station {#AppVersion}
AppPublisher=SONG Labs
AppPublisherURL=https://github.com/fullstackjefsong/rumble-at-myrtle-av
AppSupportURL=https://github.com/fullstackjefsong/rumble-at-myrtle-av/issues
VersionInfoVersion={#AppVersion}
VersionInfoProductName=Rumble at Myrtle Av Station
VersionInfoCompany=SONG Labs
VersionInfoDescription=Rumble at Myrtle Av Station Setup
; Per-user install, no admin prompt: %LOCALAPPDATA%\Programs\RumbleMyrtle (same folder as earlier versions).
PrivilegesRequired=lowest
DefaultDirName={autopf}\RumbleMyrtle
DisableProgramGroupPage=yes
DisableDirPage=auto
WizardStyle=modern
SetupIconFile=..\release\obj\rumblemyrtle.ico
UninstallDisplayIcon={app}\RumbleMyrtle.exe
OutputDir=..\release
OutputBaseFilename=RumbleMyrtle-Setup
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
Root: HKCU; Subkey: "Software\Microsoft\Windows\CurrentVersion\Uninstall\RumbleMyrtle"; ValueType: none; Flags: deletekey

[Icons]
Name: "{userprograms}\Rumble at Myrtle Av Station"; Filename: "{app}\RumbleMyrtle.exe"; Comment: "Play Rumble at Myrtle Av Station"
Name: "{userdesktop}\Rumble at Myrtle Av Station"; Filename: "{app}\RumbleMyrtle.exe"; Comment: "Play Rumble at Myrtle Av Station"; Tasks: desktopicon

[Run]
Filename: "{app}\RumbleMyrtle.exe"; Description: "Play Rumble at Myrtle Av Station"; Flags: nowait postinstall skipifsilent

[UninstallDelete]
Type: filesandordirs; Name: "{app}\AppProfile"
Type: filesandordirs; Name: "{app}\web"
Type: dirifempty; Name: "{app}"

[Code]
function OpenEvent(Access: Cardinal; Inherit: Boolean; Name: String): THandle; external 'OpenEventW@kernel32.dll stdcall';
function SetEvent(Handle: THandle): Boolean; external 'SetEvent@kernel32.dll stdcall';
function CloseHandle(Handle: THandle): Boolean; external 'CloseHandle@kernel32.dll stdcall';

{ Signals a running RumbleMyrtle (any version) to quit so its files can be replaced or removed. }
procedure StopRumbleMyrtle;
var
  H: THandle;
  I: Integer;
begin
  H := OpenEvent($0002, False, 'Local\RumbleMyrtle-Quit');
  if H <> 0 then
  begin
    SetEvent(H);
    CloseHandle(H);
  end;
  I := 0;
  while CheckForMutexes('Local\RumbleMyrtle-Play') and (I < 50) do
  begin
    Sleep(100);
    I := I + 1;
  end;
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
begin
  StopRumbleMyrtle;
  Result := '';
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
begin
  if CurUninstallStep = usUninstall then StopRumbleMyrtle;
end;
