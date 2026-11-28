# Loading health cover data from your own computer

The monthly PrivateHealth.gov.au load is about 2 GB unzipped, which is too much for the small production VM.
Run it on your own computer instead: it downloads and parses the ZIP locally and writes the rows to the
production database through an SSH tunnel. The VM only carries the tunnel.

```sh
export PHIO_ZIP_URL='<data.gov.au privatehealth ZIP address>'
DRY_RUN=1 scripts/health-load-local.sh          # download and validate only, nothing is written

export SSH_HOST=<vm name from ~/.ssh/config> DB_HOST=<database host> DB_USER=askrighto DB_NAME=<database>
read -rs DB_PASSWORD && export DB_PASSWORD      # typed, never put on the command line or in a file
scripts/health-load-local.sh
```

Needs Node 24, `unzip`, `curl` and about 3 GB of free disk. The script uses a 2 GB heap by default and deletes its
files and the tunnel on exit. ``ASKRIGHTO_DB_SSL_SERVERNAME` makes the TLS check use the real database host name
although the connection goes to `localhost`. Set `HEALTH_PROGRESS=1` (the script does) to see heap use per file.
The load replaces all health rows in one transaction, so a failed run leaves the old data.
